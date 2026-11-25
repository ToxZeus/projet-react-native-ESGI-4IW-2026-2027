// L'utilisateur tel que l'application l'utilise : le reste du code ne connaît pas le type User de Firebase.
export type AppUser = {
  uid: string;
  email: string;
};

export type Credentials = {
  email: string;
  password: string;
};
