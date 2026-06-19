import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ShieldAlert } from "lucide-react";

interface LoginModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onLogin: () => void;
}

export default function LoginModal({ open, onOpenChange, onLogin }: LoginModalProps) {
  const [code, setCode] = useState("");
  const [error, setError] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (code.toLowerCase() === "admin") {
      setError(false);
      setCode("");
      onLogin();
      onOpenChange(false);
    } else {
      setError(true);
    }
  };

  const handleClose = () => {
    setCode("");
    setError(false);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="bg-[#FAF9F6] border-black/5 text-neutral-800 sm:max-w-md shadow-2xl shadow-neutral-200">
        <DialogHeader>
          <div className="mx-auto mb-3 size-12 rounded-full bg-[#F5F0E6] flex items-center justify-center">
            <ShieldAlert className="size-6 text-[#8A6A2F]" />
          </div>
          <DialogTitle className="text-center text-xl font-bold text-neutral-800">
            The Brunch Café — Management Access
          </DialogTitle>
          <DialogDescription className="text-center text-neutral-500">
            Enter the admin code to access the manager dashboard.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <Input
              type="password"
              placeholder="Admin code"
              value={code}
              onChange={(e) => {
                setCode(e.target.value);
                setError(false);
              }}
              className="bg-white border-black/10 text-neutral-800 placeholder:text-neutral-400 focus-visible:ring-[#8A6A2F] h-11"
              autoFocus
            />
            {error && <p className="mt-2 text-sm text-[#8A6A2F] font-medium">Incorrect code. Please try again.</p>}
          </div>

          <Button type="submit" className="w-full bg-[#8A6A2F] hover:bg-[#755823] text-white font-semibold rounded-md h-11">
            Unlock Dashboard
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
