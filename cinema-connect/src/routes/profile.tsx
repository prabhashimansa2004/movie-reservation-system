import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Save, ShieldAlert, Trash2, UserRound } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useApp } from "@/context/AppContext";

export const Route = createFileRoute("/profile")({
  head: () => ({
    meta: [
      { title: "Account Profile | CineReserve" },
      {
        name: "description",
        content:
          "Update your CineReserve contact details, manage notification settings or permanently delete your account.",
      },
      { property: "og:title", content: "Account Profile | CineReserve" },
      {
        property: "og:description",
        content: "Manage your CineReserve account details and preferences.",
      },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ProfilePage,
});

function ProfilePage() {
  const { user, updateUser, deleteAccount, accountDeleted, bookings } = useApp();
  const [form, setForm] = useState(user);
  useEffect(() => setForm(user), [user]);

  if (accountDeleted) {
    return (
      <div className="mx-auto max-w-md px-4 py-24 text-center">
        <ShieldAlert className="mx-auto size-10 text-destructive" />
        <h1 className="mt-4 font-display text-3xl">Account deleted</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Your account has been removed from the database.
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <div className="flex items-center gap-4">
        <div className="grid size-16 place-items-center rounded-full border border-primary/40 bg-primary/10">
          <UserRound className="size-7 text-primary" />
        </div>
        <div>
          <h1 className="font-display text-4xl leading-none">{user.name}</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {bookings.length} bookings · member since 2025
          </p>
        </div>
      </div>

      <form
        className="mt-10 space-y-5 rounded-xl border border-border bg-card p-6"
        onSubmit={async (e) => {
          e.preventDefault();
          if (!(await updateUser(form))) return;
          toast.success("Profile updated");
        }}
      >
        <h2 className="font-display text-2xl">Personal details</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="name">Full name</Label>
            <Input
              id="name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="phone">Mobile</Label>
            <Input
              id="phone"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="city">City</Label>
            <Input
              id="city"
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
            />
          </div>
        </div>
        <Button type="submit">
          <Save className="size-4" /> Save changes
        </Button>
      </form>

      <div className="mt-8 rounded-xl border border-destructive/40 bg-destructive/5 p-6">
        <h2 className="font-display text-2xl text-destructive">Danger zone</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Deleting your account removes your profile, watchlists and streaming history. Cancel your
          reservations before deleting the account.
        </p>
        <Separator className="my-4" />
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="destructive">
              <Trash2 className="size-4" /> Delete my account
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete this account permanently?</AlertDialogTitle>
              <AlertDialogDescription>
                This cannot be undone. All personal data linked to {user.email} will be removed from
                CineReserve.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Keep my account</AlertDialogCancel>
              <AlertDialogAction
                onClick={async () => {
                  if (!(await deleteAccount())) return;
                  toast.success("Account deleted");
                }}
              >
                Yes, delete it
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </div>
  );
}
