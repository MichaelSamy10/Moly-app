import { SetupForm } from "@/components/admin/Register";

export default function SetupPage() {
  return (
    <>
      <p className="m-0">
        Make the first admin. Type the setup code you added in Vercel and your email, then confirm with your fingerprint, face
        or screen lock.
      </p>
      <SetupForm />
    </>
  );
}
