import { type AppType } from "next/dist/shared/lib/utils";
import { Geist } from "next/font/google";

import "~/styles/globals.css";
import { AuthProvider } from "~/contexts/AuthContext";

const geist = Geist({
  subsets: ["latin"],
});

const MyApp: AppType = ({ Component, pageProps }) => {
  return (
    <AuthProvider>
      <div className={geist.className}>
        <Component {...pageProps} />
      </div>
    </AuthProvider>
  );
};

export default MyApp;
