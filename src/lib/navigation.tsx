import { useEffect, useState, type AnchorHTMLAttributes } from "react";
export function useLocation() {
  const [hash, setHash] = useState(window.location.hash);
  useEffect(() => {
    const change = () => setHash(window.location.hash);
    window.addEventListener("hashchange", change);
    return () => window.removeEventListener("hashchange", change);
  }, []);
  return new URL(hash.slice(1) || "/", window.location.origin);
}
export function usePathname() {
  return useLocation().pathname;
}
export function useRouter() {
  return {
    push: (url: string) => {
      window.location.hash = url;
    },
    replace: (url: string) => {
      window.history.replaceState(null, "", `#${url}`);
      window.dispatchEvent(new HashChangeEvent("hashchange"));
    },
    refresh: () => window.dispatchEvent(new Event("archive-refresh")),
  };
}
export default function Link({
  href = "",
  children,
  ...props
}: AnchorHTMLAttributes<HTMLAnchorElement>) {
  return (
    <a href={href.startsWith("/") ? "#" + href : href} {...props}>
      {children}
    </a>
  );
}
