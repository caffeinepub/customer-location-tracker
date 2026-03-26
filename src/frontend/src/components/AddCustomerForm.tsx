import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, Lock, MapPin, UserRound } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useAddEntry } from "../hooks/useQueries";

export default function AddCustomerForm() {
  const { identity, login } = useInternetIdentity();
  const isLoggedIn = !!identity;
  const [customerName, setCustomerName] = useState("");
  const [location, setLocation] = useState("");
  const [errors, setErrors] = useState<{
    customerName?: string;
    location?: string;
  }>({});
  const addEntry = useAddEntry();

  function validate() {
    const errs: typeof errors = {};
    if (!customerName.trim()) errs.customerName = "Customer name is required.";
    if (!location.trim()) errs.location = "Location is required.";
    return errs;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }
    setErrors({});
    try {
      await addEntry.mutateAsync({
        customerName: customerName.trim(),
        location: location.trim(),
      });
      toast.success("Location added successfully!");
      setCustomerName("");
      setLocation("");
    } catch {
      toast.error("Failed to add location. Please try again.");
    }
  }

  return (
    <Card className="shadow-card border-border">
      <CardHeader className="pb-4">
        <CardTitle className="text-base font-bold flex items-center gap-2">
          <MapPin className="w-4 h-4 text-primary" />
          Add New Customer Location
        </CardTitle>
      </CardHeader>
      <CardContent>
        {!isLoggedIn ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center gap-4 py-6 text-center"
            data-ocid="form.panel"
          >
            <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center">
              <Lock className="w-5 h-5 text-muted-foreground" />
            </div>
            <div>
              <p className="font-semibold text-foreground text-sm">
                Login required
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                You need to be logged in to add customer locations.
              </p>
            </div>
            <Button
              size="sm"
              onClick={login}
              className="w-full"
              data-ocid="form.primary_button"
            >
              Login to Continue
            </Button>
          </motion.div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="flex flex-col gap-4"
            data-ocid="form.panel"
          >
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="customerName" className="text-xs font-semibold">
                Customer Name <span className="text-destructive">*</span>
              </Label>
              <div className="relative">
                <UserRound className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                <Input
                  id="customerName"
                  placeholder="e.g. John Smith"
                  value={customerName}
                  onChange={(e) => {
                    setCustomerName(e.target.value);
                    if (errors.customerName)
                      setErrors((p) => ({ ...p, customerName: undefined }));
                  }}
                  className="pl-9 text-sm"
                  data-ocid="form.input"
                />
              </div>
              <AnimatePresence>
                {errors.customerName && (
                  <motion.p
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="text-xs text-destructive"
                    data-ocid="form.error_state"
                  >
                    {errors.customerName}
                  </motion.p>
                )}
              </AnimatePresence>
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="location" className="text-xs font-semibold">
                Location <span className="text-destructive">*</span>
              </Label>
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                <Input
                  id="location"
                  placeholder="e.g. 123 Main St, New York"
                  value={location}
                  onChange={(e) => {
                    setLocation(e.target.value);
                    if (errors.location)
                      setErrors((p) => ({ ...p, location: undefined }));
                  }}
                  className="pl-9 text-sm"
                  data-ocid="form.textarea"
                />
              </div>
              <AnimatePresence>
                {errors.location && (
                  <motion.p
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="text-xs text-destructive"
                    data-ocid="form.error_state"
                  >
                    {errors.location}
                  </motion.p>
                )}
              </AnimatePresence>
            </div>

            <Button
              type="submit"
              className="w-full mt-1"
              disabled={addEntry.isPending}
              data-ocid="form.submit_button"
            >
              {addEntry.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Adding...
                </>
              ) : (
                "Add Location"
              )}
            </Button>

            {addEntry.isPending && (
              <p
                className="text-xs text-center text-muted-foreground"
                data-ocid="form.loading_state"
              >
                Saving to blockchain...
              </p>
            )}
          </form>
        )}
      </CardContent>
    </Card>
  );
}
