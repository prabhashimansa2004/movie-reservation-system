package com.moviereservation.modules.streaming.pattern.decorator;

import com.moviereservation.modules.streaming.dto.DownloadRequest;
import com.moviereservation.modules.streaming.dto.DownloadResponse;
import com.moviereservation.modules.streaming.service.StreamingAccessService;

/** Concrete Decorator: adds the existing purchase-entitlement check before downloading. */
public class PurchaseRequiredDownloadDecorator extends DownloadOperationDecorator {

    private final StreamingAccessService accessService;

    public PurchaseRequiredDownloadDecorator(DownloadOperation wrapped, StreamingAccessService accessService) {
        super(wrapped);
        this.accessService = accessService;
    }

    @Override
    public DownloadResponse execute(DownloadRequest request) {
        accessService.requirePurchase(request.getUserId(), request.getMovieId());
        return wrapped.execute(request);
    }
}
