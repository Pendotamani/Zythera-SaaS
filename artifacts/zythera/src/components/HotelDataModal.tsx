import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useHotelData, HotelData } from "@/contexts/HotelDataContext";
import { Building2, Trash2, Save } from "lucide-react";

interface HotelDataModalProps {
  open: boolean;
  onClose: () => void;
}

function NumericField({
  label,
  placeholder,
  prefix,
  suffix,
  value,
  onChange,
  id,
}: {
  label: string;
  placeholder: string;
  prefix?: string;
  suffix?: string;
  value: string;
  onChange: (v: string) => void;
  id: string;
}) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="text-sm font-medium text-foreground">
        {label}
      </label>
      <div className="flex items-center border border-input rounded-xl overflow-hidden bg-white shadow-sm focus-within:ring-2 focus-within:ring-primary/30 focus-within:border-primary transition-all">
        {prefix && (
          <span className="px-3 py-3 text-muted-foreground text-sm bg-muted border-r border-input select-none">
            {prefix}
          </span>
        )}
        <input
          id={id}
          type="number"
          min="0"
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="flex-1 px-3 py-3 text-sm outline-none bg-transparent"
          data-testid={`input-hotel-${id}`}
        />
        {suffix && (
          <span className="px-3 py-3 text-muted-foreground text-sm bg-muted border-l border-input select-none">
            {suffix}
          </span>
        )}
      </div>
    </div>
  );
}

export function HotelDataModal({ open, onClose }: HotelDataModalProps) {
  const { hotelData, setHotelData, clearData } = useHotelData();

  const [revenue, setRevenue] = useState("");
  const [rooms, setRooms] = useState("");
  const [occupancy, setOccupancy] = useState("");
  const [adr, setAdr] = useState("");
  const [costs, setCosts] = useState("");

  useEffect(() => {
    if (open) {
      setRevenue(hotelData.monthlyRevenue != null ? String(hotelData.monthlyRevenue) : "");
      setRooms(hotelData.numberOfRooms != null ? String(hotelData.numberOfRooms) : "");
      setOccupancy(hotelData.occupancyPercent != null ? String(hotelData.occupancyPercent) : "");
      setAdr(hotelData.averageRoomRate != null ? String(hotelData.averageRoomRate) : "");
      setCosts(hotelData.monthlyCosts != null ? String(hotelData.monthlyCosts) : "");
    }
  }, [open, hotelData]);

  const computedProfit =
    revenue && costs
      ? Number(revenue) - Number(costs)
      : null;

  const handleSave = () => {
    const data: HotelData = {};
    if (revenue) data.monthlyRevenue = Number(revenue);
    if (rooms) data.numberOfRooms = Number(rooms);
    if (occupancy) data.occupancyPercent = Number(occupancy);
    if (adr) data.averageRoomRate = Number(adr);
    if (costs) data.monthlyCosts = Number(costs);
    setHotelData(data);
    onClose();
  };

  const handleClear = () => {
    clearData();
    setRevenue("");
    setRooms("");
    setOccupancy("");
    setAdr("");
    setCosts("");
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={(v) => { if (!v) onClose(); }}>
      <DialogContent className="sm:max-w-md rounded-2xl border-border bg-white shadow-xl">
        <DialogHeader>
          <div className="flex items-center gap-3 mb-1">
            <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center">
              <Building2 className="w-5 h-5 text-primary" />
            </div>
            <DialogTitle className="text-lg font-semibold">Your Hotel Data</DialogTitle>
          </div>
          <DialogDescription className="text-sm text-muted-foreground">
            Enter your hotel's financial details. Zythera AI uses this to give you personalized, specific recommendations instead of generic advice.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 pt-2">
          <NumericField id="revenue" label="Monthly Revenue" prefix="$" placeholder="e.g. 120000" value={revenue} onChange={setRevenue} />
          <NumericField id="rooms" label="Number of Rooms" placeholder="e.g. 45" value={rooms} onChange={setRooms} />
          <div className="grid grid-cols-2 gap-3">
            <NumericField id="occupancy" label="Occupancy Rate" suffix="%" placeholder="e.g. 72" value={occupancy} onChange={setOccupancy} />
            <NumericField id="adr" label="Avg Room Rate / Night" prefix="$" placeholder="e.g. 180" value={adr} onChange={setAdr} />
          </div>
          <NumericField id="costs" label="Monthly Operating Costs" prefix="$" placeholder="e.g. 78000" value={costs} onChange={setCosts} />

          {computedProfit !== null && (
            <div className={`rounded-xl px-4 py-3 text-sm font-medium flex items-center justify-between ${computedProfit >= 0 ? "bg-green-50 text-green-700 border border-green-100" : "bg-red-50 text-red-700 border border-red-100"}`}>
              <span>Estimated Net Profit</span>
              <span className="font-bold font-mono">
                {computedProfit >= 0 ? "+" : ""}${computedProfit.toLocaleString()}
              </span>
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <Button
              variant="outline"
              onClick={handleClear}
              className="flex-none gap-2 rounded-xl border-border text-muted-foreground hover:text-destructive hover:border-destructive/30"
              data-testid="button-clear-hotel-data"
            >
              <Trash2 className="w-4 h-4" />
              Clear
            </Button>
            <Button
              onClick={handleSave}
              className="flex-1 gap-2 rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 shadow-sm"
              data-testid="button-save-hotel-data"
            >
              <Save className="w-4 h-4" />
              Save & Activate
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
