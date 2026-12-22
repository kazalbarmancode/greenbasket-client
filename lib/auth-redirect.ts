
export const getSignInUrl = (callbackURL = "/") => {
  return `/signIn?callbackURL=${encodeURIComponent(callbackURL)}`;
};

export const redirectToSignIn = (
  router: { replace: (url: string) => void },
  callbackURL = "/"
) => {
  router.replace(getSignInUrl(callbackURL));
};
