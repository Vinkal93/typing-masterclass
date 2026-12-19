import { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import AdLayout from "@/components/AdLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Download, Monitor, Smartphone, Store } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import SEO from "@/components/SEO";

// Update this after the app is published on the Microsoft Store.
const MS_STORE_URL = "";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

const DownloadPage = () => {
  const [installEvent, setInstallEvent] = useState<BeforeInstallPromptEvent | null>(null);
  const [isStandalone, setIsStandalone] = useState(false);
  const [canInstall, setCanInstall] = useState(false);

  useEffect(() => {
    document.title = "Download Typing Master App | Install on Windows, Android & iOS";
    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      // iOS Safari
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;
    setIsStandalone(standalone);

    const handler = (e: Event) => {
      // Chrome/Edge fire this once the page qualifies as installable.
      // Keep the event so the Install button can call prompt() inside the click.
      e.preventDefault();
      setInstallEvent(e as BeforeInstallPromptEvent);
      setCanInstall(true);
    };
    const installed = () => {
      setCanInstall(false);
      setIsStandalone(true);
      toast({ title: "App installed!", description: "Typing Master is now on your device." });
    };
    window.addEventListener("beforeinstallprompt", handler);
    window.addEventListener("appinstalled", installed);
    return () => {
      window.removeEventListener("beforeinstallprompt", handler);
      window.removeEventListener("appinstalled", installed);
    };
  }, []);

  const handleInstall = async () => {
    if (!installEvent) {
      toast({
        title: "Install from your browser menu",
        description: "Use the install / add-to-home-screen option in your browser's address bar or menu.",
      });
      return;
    }
    // Must run inside the click handler (user gesture) — Chrome enforces this.
    await installEvent.prompt();
    const choice = await installEvent.userChoice;
    if (choice.outcome === "accepted") {
      setCanInstall(false);
    }
    setInstallEvent(null);
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <SEO
        title="Download Typing Master App — Windows, Android & iOS"
        description="Install the Typing Master app on Windows, Android or iOS. Free typing tests, WPM checks, Hindi and English practice right from your device."
        keywords="typing master app, download typing master, typing test app, install typing master"
        breadcrumbs={[{ name: "Home", path: "/" }, { name: "Download App", path: "/download" }]}
      />
      <Navbar />
      <AdLayout showSidebar={false}>
        <main className="container mx-auto px-4 py-8 flex-1 max-w-4xl">
          <h1 className="text-4xl font-bold text-foreground text-center mb-4">Download the App</h1>
          <p className="text-muted-foreground text-center mb-8 max-w-2xl mx-auto">
            Typing Master works as an installable app on Windows, Android and iOS. The app always loads
            the latest version automatically — every update on the website appears in the app too.
          </p>

          <div className="flex flex-col items-center gap-3 mb-10">
            {isStandalone ? (
              <p className="text-sm text-muted-foreground">You are already using the installed app.</p>
            ) : (
              <>
                <Button size="lg" onClick={handleInstall} className="gap-2">
                  <Download className="h-5 w-5" /> {canInstall ? "Install App Now" : "Install App"}
                </Button>
                <p className="text-xs text-muted-foreground text-center">
                  {canInstall
                    ? "Your browser is ready — clicking the button opens the install prompt."
                    : "If the button only shows a tip, use the install icon in the browser address bar. It installs the same app."}
                </p>
              </>
            )}
            <p className="text-xs text-muted-foreground text-center">
              Works in Chrome, Edge, Safari and Samsung Internet. No store account needed.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-3 mb-10">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base"><Monitor className="h-5 w-5 text-primary" /> Windows</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm text-muted-foreground">
                <p>Open this site in Chrome or Edge, then click the install icon in the address bar.</p>
                <p>The app gets its own window, taskbar icon and offline page.</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base"><Smartphone className="h-5 w-5 text-primary" /> Android & iOS</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm text-muted-foreground">
                <p>Android (Chrome): menu → <span className="text-foreground">Install app</span>.</p>
                <p>iPhone (Safari): Share → <span className="text-foreground">Add to Home Screen</span>.</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base"><Store className="h-5 w-5 text-primary" /> Microsoft Store</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm text-muted-foreground">
                <p>The Windows app is being published on the Microsoft Store.</p>
                {MS_STORE_URL ? (
                  <a href={MS_STORE_URL} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                    Get it from the Microsoft Store
                  </a>
                ) : (
                  <p>Until then, use the Install App button above — it is the same app.</p>
                )}
              </CardContent>
            </Card>
          </div>
        </main>
        <Footer />
      </AdLayout>
    </div>
  );
};

export default DownloadPage;
