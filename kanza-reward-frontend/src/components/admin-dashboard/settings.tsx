"use client";

import React, { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { toast } from "sonner";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Select, SelectTrigger, SelectContent, SelectItem, SelectValue } from "@/components/ui/select";


export default function SettingsPanel() {
  const { setTheme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  // Profile state (local mock)
  const [displayName, setDisplayName] = useState("Admin User");
  const [email, setEmail] = useState("admin@example.com");

  // Preferences
  const [notifications, setNotifications] = useState(true);
  const [language, setLanguage] = useState("en");

  useEffect(() => {
    const id = setTimeout(() => setMounted(true), 0);
    return () => clearTimeout(id);
  }, []);

  const handleSave = () => {
    // In a real app you'd call an API here.
    toast.success("Settings saved");
  };

  const handleReset = () => {
    setDisplayName("Admin User");
    setEmail("admin@example.com");
    setNotifications(true);
    setLanguage("en");
    setTheme("system");
    toast("Settings reset", { description: "Reverted to defaults" });
  };

  return (
    <div className="max-w-4xl mx-auto p-4">
      <Card>
        <CardHeader>
          <CardTitle>Settings</CardTitle>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Account Section */}
          <section>
            <h3 className="mb-3 text-sm font-medium">Account</h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <Label htmlFor="displayName">Display name</Label>
                <Input
                  id="displayName"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Your name"
                  className="mt-2"
                />
              </div>

              <div>
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="mt-2"
                />
              </div>
            </div>
          </section>

          <Separator />

          {/* Appearance / Theme */}
          <section>
            <h3 className="mb-3 text-sm font-medium">Appearance</h3>
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-medium">Theme</p>
                <p className="text-xs text-muted-foreground">Choose light, dark or follow system</p>
              </div>

              <div className="flex items-center gap-2">
                {/* Render controls only after mount to avoid hydration issues */}
                {mounted ? (
                  <Select onValueChange={(val) => setTheme(val)} defaultValue={resolvedTheme ?? "system"}>
                    <SelectTrigger className="w-[160px]">
                      <SelectValue placeholder={resolvedTheme ?? "system"} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="light">Light</SelectItem>
                      <SelectItem value="dark">Dark</SelectItem>
                      <SelectItem value="system">System</SelectItem>
                    </SelectContent>
                  </Select>
                ) : (
                  <div className="w-[160px] h-8 rounded-md bg-muted/20 animate-pulse" />
                )}
              </div>
            </div>
          </section>

          <Separator />

          {/* Preferences */}
          <section>
            <h3 className="mb-3 text-sm font-medium">Preferences</h3>

            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">Email Notifications</p>
                <p className="text-xs text-muted-foreground">Receive updates and news via email</p>
              </div>
              <div>
                <Switch checked={notifications} onCheckedChange={(val: boolean) => setNotifications(val)} />
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">Language</p>
                <p className="text-xs text-muted-foreground">Select your preferred language</p>
              </div>

              <div className="w-48">
                <Select value={language} onValueChange={(val) => setLanguage(val)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="en">English</SelectItem>
                    <SelectItem value="es">Español</SelectItem>
                    <SelectItem value="fr">Français</SelectItem>
                    <SelectItem value="hi">Hindi</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </section>
        </CardContent>

        <CardFooter className="flex items-center justify-between">
          <div className="flex gap-2">
            <Button variant="ghost" onClick={handleReset}>Reset</Button>
          </div>

          <div className="flex gap-2">
            <Button onClick={handleSave}>Save changes</Button>
          </div>
        </CardFooter>
      </Card>
    </div>
  );
}
