import { FileText } from "lucide-react";

interface HeaderProps {
  title?: string;
  showLogo?: boolean;
}

export function Header({ title, showLogo = true }: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 bg-card/80 backdrop-blur-lg border-b border-border/50 safe-area-top">
      <div className="flex items-center gap-3 px-4 h-14 max-w-lg mx-auto">
        {showLogo && (
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg paper-gradient">
              <FileText className="h-5 w-5 text-white" />
            </div>
            <span className="font-bold text-lg text-foreground">
              Paper<span className="text-primary">Ease</span>
            </span>
          </div>
        )}
        {title && !showLogo && (
          <h1 className="font-semibold text-lg text-foreground">{title}</h1>
        )}
      </div>
    </header>
  );
}
