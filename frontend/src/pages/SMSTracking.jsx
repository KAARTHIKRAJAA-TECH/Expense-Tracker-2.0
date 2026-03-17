import { useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/context/AuthContext";
import { Copy, Check } from "lucide-react";

export default function SMSTracking() {
  const { user } = useAuth();
  const [copied, setCopied] = useState(false);

  const webhookUrl = useMemo(() => {
    if (!user?.sms_token) return "";

    const apiUrl = import.meta.env.VITE_API_URL || "/api";
    let apiOrigin;

    try {
      apiOrigin = new URL(apiUrl, window.location.origin).origin;
    } catch {
      return "";
    }

    const incomingUrl = new URL("/api/sms/incoming", apiOrigin);
    incomingUrl.searchParams.set("token", user.sms_token);
    return incomingUrl.toString();
  }, [user?.sms_token]);

  const handleCopy = async () => {
    if (!webhookUrl) return;
    try {
      await navigator.clipboard.writeText(webhookUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-4xl space-y-6 animate-in fade-in-0 duration-300">
      <h1 className="text-2xl font-bold">SMS Tracking</h1>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Your SMS Webhook URL</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="text-sm text-muted-foreground">
            Paste this URL into your SMS forwarding app. It is unique to your account.
          </p>
          <div className="flex flex-col sm:flex-row gap-2">
            <Input readOnly value={webhookUrl} placeholder="Login to generate your SMS URL" />
            <Button type="button" variant="outline" onClick={handleCopy} disabled={!webhookUrl} className="w-full sm:w-auto">
              {copied ? <Check className="h-4 w-4 mr-2" /> : <Copy className="h-4 w-4 mr-2" />}
              {copied ? "Copied" : "Copy"}
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">
            Keep this URL private. Anyone with it can post SMS data to your account.
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">How To Set Up</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          <p>1. Open your SMS forwarding app.</p>
          <p>2. Create a new HTTP/Webhook rule for incoming SMS.</p>
          <p>3. Paste the URL above.</p>
          <p>4. Save the rule and send a test SMS.</p>
        </CardContent>
      </Card>
    </div>
  );
}
