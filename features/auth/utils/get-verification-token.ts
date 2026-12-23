export const getVerificationToken: (fragment: string) => string | null = (fragment) => {
  const params = new URLSearchParams(fragment.slice(1));
  const tokens = params.getAll("token");
  const [token] = tokens;

  if (tokens.length !== 1 || !token || !/^[A-Za-z0-9_-]{43}$/.test(token)) {
    return null;
  }

  return token;
};
