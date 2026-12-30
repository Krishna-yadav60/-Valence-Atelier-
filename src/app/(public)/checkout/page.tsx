import { redirect } from "next/navigation";

// Online checkout is not offered. Projects start with an enquiry / free
// consultation, and payment terms are agreed in the project proposal.
export default function CheckoutPage() {
  redirect("/contact?consultation=1");
}
