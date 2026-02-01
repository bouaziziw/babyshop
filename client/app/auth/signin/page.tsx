import SignInForm from '../../../components/pages/auth/SignInForm';

export default function SignInPage() {
  return (
    <div className="p-5 md:p-10">
      <div className="max-w-4xl mx-auto bg-babyshopWhite p-5 md:p-10 flex flex-col items-center rounded-md border shadow">
        <div className="text-center">
          <h3 className="text-2xl font-semibold mb-1">Sign In</h3>
          <p>
            Login to access{' '}
            <span className="text-babyshopSky font-medium">BabyShop</span>
          </p>
        </div>
        <SignInForm />
      </div>
    </div>
  );
}
