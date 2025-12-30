"use client"

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const Footer = ({ t }: { t: any }) => {
  return (
    <footer className="py-16 border-t border-foreground/5 text-center text-foreground/40 font-medium px-6">
      <div className="flex justify-center gap-8 mb-8">
        <a href="#" className="hover:text-orange-btn transition-colors">{t.footer.policy}</a>
        <a href="#" className="hover:text-orange-btn transition-colors">{t.footer.terms}</a>
        <a href="#" className="hover:text-orange-btn transition-colors">{t.footer.contact}</a>
      </div>
      <p>&copy; 2025 Ride&Go Africa. {t.footer.rights}</p>
    </footer>
  );
};