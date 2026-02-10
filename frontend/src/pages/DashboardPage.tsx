import { useState, type FormEvent } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/components/ui/toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import type { PhishingAttempt, PhishingTemplate } from "@/types";

function getStatusBadge(status: string) {
  const variantMap: Record<string, "pending" | "sent" | "clicked"> = {
    pending: "pending",
    sent: "sent",
    clicked: "clicked",
  };
  return (
    <Badge variant={variantMap[status] ?? "default"}>
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </Badge>
  );
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleString();
}

export default function DashboardPage() {
  const [recipientEmail, setRecipientEmail] = useState("");
  const [templateId, setTemplateId] = useState("");
  const { user, logout } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const {
    data: templates = [],
    isLoading: templatesLoading,
  } = useQuery<PhishingTemplate[]>({
    queryKey: ["phishing-templates"],
    queryFn: async () => {
      const { data } = await api.get("/phishing-templates");
      return data;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  const {
    data: attempts = [],
    isLoading: attemptsLoading,
  } = useQuery<PhishingAttempt[]>({
    queryKey: ["phishing-attempts"],
    queryFn: async () => {
      const { data } = await api.get("/phishing-attempts");
      return data;
    },
    refetchInterval: 10_000, // Auto-refetch every 10 seconds
  });

  const sendMutation = useMutation({
    mutationFn: async () => {
      const { data } = await api.post("/phishing-attempts", {
        recipientEmail,
        templateId,
      });
      return data;
    },
    onSuccess: () => {
      toast({
        title: "Phishing attempt sent",
        description: `Email queued for ${recipientEmail}`,
      });
      setRecipientEmail("");
      setTemplateId("");
      queryClient.invalidateQueries({ queryKey: ["phishing-attempts"] });
    },
    onError: (error: unknown) => {
      const message =
        (error as { response?: { data?: { message?: string } } })?.response
          ?.data?.message ?? "Failed to send phishing attempt";
      toast({
        title: "Error",
        description: message,
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!templateId) {
      toast({
        title: "Select a template",
        description: "Please select a phishing email template.",
        variant: "destructive",
      });
      return;
    }
    sendMutation.mutate();
  };

  return (
    <div className="min-h-screen bg-muted">
      <header className="border-b bg-background">
        <div className="mx-auto max-w-6xl flex items-center justify-between px-6 py-4">
          <h1 className="text-xl font-bold">Phishing Simulator</h1>
          <div className="flex items-center gap-4">
            <span className="text-sm text-muted-foreground">{user?.email}</span>
            <Button variant="outline" size="sm" onClick={logout}>
              Sign Out
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-8 space-y-8">
        {/* Send Phishing Form */}
        <Card>
          <CardHeader>
            <CardTitle>Send Phishing Test</CardTitle>
            <CardDescription>
              Enter a recipient email and choose a template to send a simulated
              phishing email.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form
              onSubmit={handleSubmit}
              className="flex flex-col sm:flex-row gap-4"
            >
              <Input
                type="email"
                placeholder="recipient@example.com"
                value={recipientEmail}
                onChange={(e) => setRecipientEmail(e.target.value)}
                required
                className="flex-1"
              />
              <Select
                value={templateId}
                onChange={(e) => setTemplateId(e.target.value)}
                required
                className="flex-1"
                disabled={templatesLoading}
              >
                <option value="">
                  {templatesLoading
                    ? "Loading templates..."
                    : "Select a template"}
                </option>
                {templates.map((t) => (
                  <option key={t._id} value={t._id}>
                    {t.name}
                  </option>
                ))}
              </Select>
              <Button type="submit" disabled={sendMutation.isPending}>
                {sendMutation.isPending ? "Sending..." : "Send"}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Attempts Table */}
        <Card>
          <CardHeader>
            <CardTitle>Phishing Attempts</CardTitle>
            <CardDescription>
              Track all phishing simulation attempts and their statuses.
              Auto-refreshes every 10 seconds.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {attemptsLoading ? (
              <div className="text-center py-8 text-muted-foreground">
                Loading attempts...
              </div>
            ) : attempts.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                No phishing attempts yet. Send your first one above.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-3 px-4 font-medium text-muted-foreground">
                        Recipient
                      </th>
                      <th className="text-left py-3 px-4 font-medium text-muted-foreground">
                        Template
                      </th>
                      <th className="text-left py-3 px-4 font-medium text-muted-foreground">
                        Status
                      </th>
                      <th className="text-left py-3 px-4 font-medium text-muted-foreground">
                        Created
                      </th>
                      <th className="text-left py-3 px-4 font-medium text-muted-foreground">
                        Clicked At
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {attempts.map((attempt) => {
                      const template =
                        typeof attempt.templateId === "object"
                          ? attempt.templateId
                          : null;
                      return (
                        <tr
                          key={attempt._id}
                          className="border-b last:border-0 hover:bg-muted/50"
                        >
                          <td className="py-3 px-4">{attempt.recipientEmail}</td>
                          <td className="py-3 px-4">
                            {template?.name ?? "Unknown"}
                          </td>
                          <td className="py-3 px-4">
                            {getStatusBadge(attempt.status)}
                          </td>
                          <td className="py-3 px-4">
                            {formatDate(attempt.createdAt)}
                          </td>
                          <td className="py-3 px-4">
                            {attempt.clickedAt
                              ? formatDate(attempt.clickedAt)
                              : "—"}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
