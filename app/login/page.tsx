'use client'

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { Package, Loader2 } from "lucide-react";
import { api } from "@/lib/api"
import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from "next/navigation";


export default function Login(){
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth()
  const navigate = useRouter()
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email || !password) {
      toast.warning("Error", { description: "Mohon isi semua field"});
      return;
    }

    setIsLoading(true);
    try {
      const response = await api.login({ email, password });
      if (response.data) {
        login(response.data.user, response.data.access_token);
        toast.success("success", { description: "Login berhasil!" });
        navigate.push("/inventory")
      } else {
        toast.warning("Error",{  description: response.message || "Login gagal"});
      }
    } catch {
      toast.warning("Error", {description: "Terjadi kesalahan saat login"});
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="w-full max-w-md">
        <div className="flex flex-col items-center mb-8">
          <div className="w-16 h-16 bg-accent rounded-2xl flex items-center justify-center mb-4">
            <Package className="w-8 h-8 text-accent-foreground" />
          </div>
          <h1 className="text-2xl font-bold text-foreground">Inventory Management</h1>
          <p className="text-muted-foreground">Kelola inventaris gudang Anda</p>
        </div>

        <Card className="border-border shadow-lg">
          <CardHeader className="space-y-1">
            <CardTitle className="text-xl">Masuk</CardTitle>
            <CardDescription>Masukkan email dan password Anda</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="email@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="h-11"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="h-11"
                />
              </div>
              <Button type="submit" className="w-full h-11 bg-accent text-accent-foreground hover:bg-accent/90" disabled={isLoading}>
                {/* {isLoading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null} */}
                Masuk
              </Button>
            </form>

            <div className="mt-6 text-center text-sm">
              <span className="text-muted-foreground">Belum punya akun? </span>
              <Link href="/register" className=" text-accent hover:underline font-medium">
                Daftar
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
