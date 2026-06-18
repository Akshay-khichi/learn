import { SignUp } from '@clerk/nextjs';

export default function SignUpPage() {
  return (
    <div
      className="min-h-screen flex items-center justify-center"
      style={{
        background: 'radial-gradient(ellipse 80% 60% at 50% -10%, rgba(124,58,237,0.15) 0%, transparent 60%), #07070d',
      }}
    >
      <SignUp
        appearance={{
          elements: {
            rootBox: 'mx-auto',
            card: 'bg-[#0d0d18] border border-white/8 shadow-float',
            headerTitle: 'text-primary',
            headerSubtitle: 'text-secondary',
            socialButtonsBlockButton: 'bg-white/5 border-white/10 text-primary hover:bg-white/10',
            formFieldInput: 'bg-white/5 border-white/10 text-primary',
            formButtonPrimary: 'bg-violet-600 hover:bg-violet-700',
            footerActionLink: 'text-violet-400 hover:text-violet-300',
          },
        }}
      />
    </div>
  );
}
