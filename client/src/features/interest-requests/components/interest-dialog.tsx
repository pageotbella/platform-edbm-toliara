import { CheckCircle2, HandHeart, LogIn, RotateCcw } from "lucide-react";
import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { useProfile } from "@/features/auth/hooks";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { type RequestStatus } from "@/config/constants";
import { useSession } from "@/lib/auth-client";
import { cn } from "@/lib/utils";
import { useMyRequests } from "../hooks";
import { InterestForm } from "./interest-form";

const EXISTING_LABELS: Record<RequestStatus, string> = {
  nouvelle: "Demande envoyée",
  en_cours: "Demande en cours",
  contact_etabli: "Contact établi",
  en_attente: "En attente",
  traitee: "Demande traitée",
  cloturee: "Clôturée",
  retiree: "Renvoyer la demande",
};

const EXISTING_HINTS: Record<RequestStatus, string> = {
  nouvelle: "Demande envoyée — en attente de prise en charge par un agent. Cliquez pour suivre votre demande.",
  en_cours: "Demande en cours de traitement par un agent. Cliquez pour suivre votre demande.",
  contact_etabli: "Demande en cours de traitement — contact établi. Cliquez pour suivre votre demande.",
  en_attente: "Demande en attente de traitement. Cliquez pour suivre votre demande.",
  traitee: "Demande traitée. Cliquez pour consulter la réponse de l'EDBM.",
  cloturee: "Demande clôturée. Cliquez pour consulter le suivi.",
  retiree: "Demande retirée — cliquez pour la renvoyer depuis votre espace.",
};

// Bouton « Je suis intéressé » : connexion requise, réservé aux investisseurs (section 9)
export function InterestDialog({
  opportunityId, opportunityTitle, slug, className, label = "Je suis intéressé", autoOpen = false,
}: {
  opportunityId: string;
  opportunityTitle: string;
  slug: string;
  className?: string;
  label?: string;
  /** Ouvre le formulaire au retour de connexion (une seule instance par page) */
  autoOpen?: boolean;
}) {
  const { data: session, isPending } = useSession();
  const [open, setOpen] = useState(false);
  const classes = cn(buttonVariants(), "h-11 w-full px-5 text-[15px]", className);
  const isInvestor = session?.user.role === "investisseur";
  // Pré-remplissage depuis le profil investisseur
  const profile = useProfile({ enabled: isInvestor });
  // Demande déjà déposée par cet investisseur sur cette opportunité (la plus récente)
  const myRequests = useMyRequests({ opportunityId }, { enabled: isInvestor });
  const existing = myRequests.data?.[0];

  // Retour de connexion depuis « Je suis intéressé » : ouvre le formulaire s'il n'y a pas déjà une demande
  useEffect(() => {
    if (!autoOpen || !isInvestor || myRequests.isPending) return;
    if (new URLSearchParams(window.location.search).get("interet") !== "1") return;
    window.history.replaceState(null, "", window.location.pathname);
    if (existing) return;
    const frame = requestAnimationFrame(() => setOpen(true));
    return () => cancelAnimationFrame(frame);
  }, [autoOpen, isInvestor, myRequests.isPending, existing]);

  if (isPending) return <Skeleton className={cn("h-11 w-full", className)} />;

  if (!session) {
    return (
      <Link to={`/connexion?next=${encodeURIComponent(`/opportunites/${slug}?interet=1`)}`} className={classes}>
        <LogIn /> {label}
      </Link>
    );
  }

  if (!isInvestor) {
    return (
      <Button disabled className={classes} title="Réservé aux comptes investisseurs">
        <HandHeart /> {label}
      </Button>
    );
  }

  if (myRequests.isPending) return <Skeleton className={cn("h-11 w-full", className)} />;

  if (existing) {
    const canResubmit = existing.status === "retiree" && !!existing.canResubmit;
    const existingLabel = existing.status === "retiree" && !canResubmit ? "Demande retirée" : EXISTING_LABELS[existing.status];
    const hint = existing.status === "retiree" && !canResubmit
      ? "Demande retirée. Cliquez pour consulter le suivi."
      : EXISTING_HINTS[existing.status];
    const Icon = canResubmit ? RotateCcw : CheckCircle2;
    return (
      <Link
        to={`/investisseur/demandes/${existing.id}`}
        className={cn(
          buttonVariants({ variant: canResubmit ? "default" : "outline" }),
          "h-11 w-full px-5 text-[15px]",
          className,
        )}
        title={hint}
      >
        <Icon /> {existingLabel}
      </Link>
    );
  }

  const [firstName, ...rest] = session.user.name.split(" ");
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button className={classes} />}>
        <HandHeart /> {label}
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="text-lg">Manifester mon intérêt</DialogTitle>
          <DialogDescription>
            Opportunité concernée : <b className="text-foreground">{opportunityTitle}</b>
          </DialogDescription>
        </DialogHeader>
        <InterestForm
          opportunityId={opportunityId}
          defaults={{
            firstName, lastName: rest.join(" "), email: session.user.email,
            phone: profile.data?.phone ?? (session.user.phone as string | null | undefined) ?? undefined,
            company: profile.data?.company ?? undefined,
            country: profile.data?.country ?? undefined,
          }}
          onSuccess={() => setOpen(false)}
        />
      </DialogContent>
    </Dialog>
  );
}
