"use client";

import { useTheme } from "next-themes";
import { useTransition, useEffect, useState } from "react";
import { Moon, Sun, LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

interface User {
  user_id: number;
  name: string;
  email: string;
  phone: string;
  address: string | null;
  role: string;
  wallet_balance: number;
  isBlocked: boolean;
}

export function AppHeader() {
  const { setTheme } = useTheme();
  const [isPending, startTransition] = useTransition();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  // Fetch user data from localStorage or API
  useEffect(() => {
    const fetchUserData = async () => {
      try {
        // First, try to get user from localStorage
        const storedUser = localStorage.getItem("user");
        const token = localStorage.getItem("token");

        if (storedUser) {
          setUser(JSON.parse(storedUser));
          setLoading(false);
          return;
        }

        // If no stored user but token exists, fetch from API
        if (token) {
          const response = await fetch("https://kanza-reward.onrender.com/api/auth/profile", {
            method: "GET",
            headers: {
              "Authorization": `Bearer ${token}`,
              "Content-Type": "application/json",
            },
          });

          if (response.ok) {
            const data = await response.json();
            if (data.success && data.user) {
              setUser(data.user);
              localStorage.setItem("user", JSON.stringify(data.user));
            }
          } else if (response.status === 401 || response.status === 403) {
            // Token expired or invalid
            localStorage.removeItem("token");
            localStorage.removeItem("user");
            router.push("/login");
          }
        } else {
          // No token found, redirect to login
          router.push("/login");
        }
      } catch (error) {
        console.error("Error fetching user data:", error);
        toast.error("Failed to load user data");
      } finally {
        setLoading(false);
      }
    };

    fetchUserData();
  }, [router]);

  const userName = user?.name || "User";
  const userEmail = user?.email || "";
  const userInitials = userName
    .split(" ")
    .map((n) => n[0] || "")
    .join("")
    .toUpperCase()
    .slice(0, 2);

  const handleLogout = () => {
    startTransition(() => {
      // Clear all auth data
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      
      // Show success message
      toast.success("Logged out successfully");
      
      // Redirect to login
      router.push("/login");
    });
  };

  if (loading) {
    return (
      <header className="fixed inset-x-0 top-0 z-50 flex h-14 w-full items-center justify-between border-b border-border bg-background px-4 shadow-sm">
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold">Vendor Dashboard</span>
        </div>
        <div className="flex items-center gap-3">
          <div className="h-8 w-8 rounded-full bg-muted animate-pulse" />
        </div>
      </header>
    );
  }

  return (
    <header className="fixed inset-x-0 top-0 z-50 flex h-14 w-full items-center justify-between border-b border-border bg-background px-4 shadow-sm">
      {/* Left Section */}
      <div className="flex items-center gap-2">
        <span className="text-sm font-semibold">Vendor Dashboard</span>
      </div>

      {/* Right Section (Theme Toggle & Profile) */}
      <div className="flex items-center gap-3">
        {/* Theme Toggle */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" aria-label="Toggle theme">
              <Sun className="hidden h-5 w-5 dark:block" />
              <Moon className="h-5 w-5 dark:hidden" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => setTheme("light")}>
              Light
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setTheme("dark")}>
              Dark
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setTheme("system")}>
              System
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <Separator orientation="vertical" className="h-5" />

        {/* User Profile Dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="flex h-9 items-center gap-2 px-2">
              <span className="hidden text-sm font-medium sm:inline-block">
                {userName}
              </span>
              <Avatar className="h-8 w-8">
                <AvatarFallback className="bg-primary text-primary-foreground text-xs font-semibold">
                  {userInitials}
                </AvatarFallback>
              </Avatar>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel className="font-normal">
              <div className="flex flex-col space-y-1">
                <p className="text-sm font-medium leading-none">{userName}</p>
                <p className="text-xs leading-none text-muted-foreground">
                  {userEmail}
                </p>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={handleLogout}
              disabled={isPending}
              className="text-red-600 focus:text-red-600 cursor-pointer"
            >
              <LogOut className="mr-2 h-4 w-4" />
              {isPending ? "Logging out..." : "Logout"}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}