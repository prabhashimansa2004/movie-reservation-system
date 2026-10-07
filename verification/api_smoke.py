#!/usr/bin/env python3
"""Run only against your local test database. Uses real HTTP; no mocked responses.
Creates a disposable customer. Optional MANAGER_EMAIL/MANAGER_PASSWORD enables
catalogue + bank-slip reservation checks. Run with --run to acknowledge writes.
No third-party Python packages. Does not replace direct SQL verification.
"""
import argparse, datetime, http.cookiejar, json, os, secrets, urllib.request, urllib.error

BASE = os.environ.get('API_URL', 'http://localhost:8080/api').rstrip('/')
class Client:
    def __init__(self):
        self.http = urllib.request.build_opener(urllib.request.HTTPCookieProcessor(http.cookiejar.CookieJar()))
    def call(self, method, path, body=None, denied=False):
        request = urllib.request.Request(BASE+path, data=None if body is None else json.dumps(body).encode(),
                                         headers={'Content-Type':'application/json'}, method=method)
        try:
            with self.http.open(request, timeout=30) as response:
                result = json.load(response)
            assert not denied, f'{method} {path} unexpectedly allowed'
            assert result.get('success', True), result
            return result.get('data')
        except urllib.error.HTTPError as error:
            if denied and error.code in (400,401,403,404,409): return None
            raise RuntimeError(f'{method} {path}: HTTP {error.code}: {error.read().decode()}') from error

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--run',action='store_true')
    if not parser.parse_args().run: parser.error('Pass --run to create test records in a dedicated local database.')
    c=Client(); guest=Client(); manager=Client(); tag='verify-'+secrets.token_hex(5)
    email=tag+'@example.test'; password=secrets.token_urlsafe(20)
    created=False; review=playlist=ticket=movie=hall=show=promo=booking=None
    staff=bool(os.environ.get('MANAGER_EMAIL') and os.environ.get('MANAGER_PASSWORD'))
    try:
        guest.call('GET','/users/me',denied=True)
        c.call('POST','/auth/register/customer',{'name':tag,'email':email,'password':password,'phoneNumber':'','preferredGenres':'Drama'})
        created=True
        c.call('POST','/auth/login',{'email':email,'password':password,'expectedRole':'CUSTOMER'})
        me=c.call('GET','/users/me')
        c.call('PUT','/users/me',{'name':tag+' edited','email':email,'phone':'0123456789','city':'Test city'})
        assert c.call('GET','/users/me')['city']=='Test city'
        print('PASS registration, session and profile update/read')
        movies=c.call('GET','/movies'); assert movies, 'Create a movie before customer smoke tests.'
        mid=movies[0]['id']
        review=c.call('POST',f'/movies/{mid}/reviews',{'rating':4,'title':tag,'body':'Initial review'})['id']
        guest.call('PUT',f'/reviews/{review}',{'rating':1,'body':'Unauthorized'},denied=True)
        c.call('PUT',f'/reviews/{review}',{'rating':5,'title':tag,'body':'Edited review'})
        assert any(str(r['id'])==str(review) and float(r['rating'])==5 for r in c.call('GET',f'/movies/{mid}/reviews'))
        c.call('DELETE',f'/reviews/{review}'); review=None
        assert not any(r.get('title')==tag for r in c.call('GET',f'/movies/{mid}/reviews'))
        print('PASS review create/read/update/delete and unauthenticated denial')
        playlist=c.call('POST','/watchlists',{'name':tag})['id']
        c.call('POST',f'/watchlists/{playlist}/items',{'movieId':mid})
        c.call('PUT',f'/watchlists/{playlist}',{'name':tag+' edited'})
        assert any(str(p['id'])==str(playlist) and p['name']==tag+' edited' for p in c.call('GET','/watchlists'))
        c.call('DELETE',f'/watchlists/{playlist}/items/{mid}')
        c.call('DELETE',f'/watchlists/{playlist}'); playlist=None
        print('PASS playlist create/read/update/delete and item writes')
        c.call('POST',f'/stream/{mid}/progress',{'seconds':20})
        c.call('POST',f'/stream/{mid}/progress',{'seconds':40})
        history=c.call('GET','/stream/history'); row=next(h for h in history if str(h['movieId'])==str(mid))
        assert row['seconds']==40
        c.call('DELETE',f"/stream/history/{row['id']}")
        assert not c.call('GET','/stream/history')
        print('PASS playback progress insert/update/read/delete')
        ticket=c.call('POST','/support/tickets',{'subject':tag,'category':'general','priority':'low','message':'Initial message'})['id']
        c.call('PUT',f'/support/tickets/{ticket}',{'subject':tag+' edited','message':'Edited message'})
        c.call('POST',f'/support/tickets/{ticket}/replies',{'message':'Test reply'})
        assert c.call('GET',f'/support/tickets/{ticket}/replies')
        assert any(t['subject']==tag+' edited' for t in c.call('GET','/support/tickets'))
        c.call('DELETE',f'/support/tickets/{ticket}'); ticket=None
        print('PASS support ticket CRUD and replies')
        # Fresh cookie jar proves the previous results were not held in a client cache.
        again=Client(); again.call('POST','/auth/login',{'email':email,'password':password,'expectedRole':'CUSTOMER'})
        assert again.call('GET','/users/me')['city']=='Test city'
        if staff:
            manager.call('POST','/auth/login',{'email':os.environ['MANAGER_EMAIL'],'password':os.environ['MANAGER_PASSWORD'],'expectedRole':'THEATRE_MANAGER'})
            body={'title':tag,'genre':'Drama','durationMins':90,'releaseDate':'2026-01-01','rating':'PG','language':'English','streamable':False,'cast':[]}
            movie=manager.call('POST','/movies',body)['id']; body['title']=tag+' edited'
            manager.call('PUT',f'/movies/{movie}',body)
            assert manager.call('GET',f'/movies/{movie}')['title']==tag+' edited'
            c.call('POST','/movies',body,denied=True)
            theatre=manager.call('GET','/theatres')[0]['id']
            hb={'theatreId':theatre,'name':tag,'screenType':'2D','totalRows':3,'totalCols':4}
            hall=manager.call('POST','/halls',hb)['id']; hb['name']=tag+' edited'
            manager.call('PUT',f'/halls/{hall}',hb)
            seats=manager.call('GET',f'/halls/{hall}/seats'); assert len(seats)==12
            seats[0]['category']='vip'; manager.call('PUT',f'/halls/{hall}/seats',{'seats':seats})
            date=(datetime.date.today()+datetime.timedelta(days=30)).isoformat()
            sb={'movieId':movie,'hallId':hall,'date':date,'startTime':'12:00','endTime':'14:00','priceMultiplier':1}
            show=manager.call('POST','/showtimes',sb)['id']; sb['startTime']='13:00'; sb['endTime']='15:00'
            manager.call('PUT',f'/showtimes/{show}',sb)
            manager.call('POST','/showtimes',sb,denied=True)
            pb={'code':tag.upper(),'title':tag,'type':'percentage','discount':10,'minSpend':0,'startsOn':datetime.date.today().isoformat(),'endsOn':date,'active':True,'banner':False}
            promo=manager.call('POST','/promotions',pb)['id']; pb['discount']=15
            manager.call('PUT',f'/promotions/{promo}',pb)
            assert float(manager.call('GET','/promotions/validate/'+pb['code'])['discount'])==15
            # Receipt payload is test evidence only; no transfer or real charge occurs.
            payload={'userId':me['id'],'showId':show,'seatIds':[seats[0]['id']],'paymentMethod':'BANK_SLIP','slipImageUrl':'data:text/plain;base64,dGVzdA==','transactionReference':tag}
            booked=c.call('POST','/bookings/reserve',payload); booking=booked['bookingId']
            c.call('POST','/bookings/reserve',payload,denied=True)
            assert any(str(b['id'])==str(booking) for b in c.call('GET','/bookings'))
            persisted=next(b for b in c.call('GET','/bookings') if str(b['id'])==str(booking))
            manager.call('PUT',f"/counter/slips/{persisted['paymentId']}/verify",{'status':'APPROVED','notes':tag})
            manager.call('PUT',f"/counter/slips/{persisted['paymentId']}/verify",{'status':'APPROVED','notes':tag},denied=True)
            c.call('POST',f'/bookings/{booking}/cancel',{'reason':'Automated verification cleanup'})
            booking=None
            print('PASS catalogue CRUD writes, overlap rejection, reservation, seat conflict and cancellation')
        else:
            print('SKIP staff/catalogue/booking checks: set MANAGER_EMAIL and MANAGER_PASSWORD.')
        print('PASS independent login reload. Also run database-verification.sql and restart checks in README.')
    finally:
        # Only records created by this run are touched. Report cleanup failures.
        for client,method,path in ([(c,'POST',f'/bookings/{booking}/cancel')] if booking else []) + ([(c,'DELETE','/users/me')] if created else []):
            try: client.call(method,path,{} if method=='POST' else None)
            except Exception as error: print('CLEANUP FAILED:',error)
        for identifier,path in [(show,'showtimes'),(hall,'halls'),(movie,'movies'),(promo,'promotions')]:
            if identifier:
                try: manager.call('DELETE',f'/{path}/{identifier}')
                except Exception as error: print('CLEANUP FAILED:',error)
        print('Test fixture prefix:',tag)

if __name__=='__main__': main()
