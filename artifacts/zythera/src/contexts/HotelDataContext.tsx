import { createContext, useContext, useState, ReactNode } from "react";

export interface HotelData {
  monthlyRevenue?: number;
  numberOfRooms?: number;
  occupancyPercent?: number;
  averageRoomRate?: number;
  monthlyCosts?: number;
}

interface HotelDataContextType {
  hotelData: HotelData;
  setHotelData: (data: HotelData) => void;
  hasData: boolean;
  clearData: () => void;
}

const HotelDataContext = createContext<HotelDataContextType | null>(null);

function loadSaved(): HotelData {
  try {
    const saved = localStorage.getItem("zythera_hotel_data");
    return saved ? JSON.parse(saved) : {};
  } catch {
    return {};
  }
}

export function HotelDataProvider({ children }: { children: ReactNode }) {
  const [hotelData, setHotelDataState] = useState<HotelData>(loadSaved);

  const hasData = Object.values(hotelData).some(
    (v) => v != null && v !== "" && !Number.isNaN(v)
  );

  const setHotelData = (data: HotelData) => {
    setHotelDataState(data);
    try {
      localStorage.setItem("zythera_hotel_data", JSON.stringify(data));
    } catch {}
  };

  const clearData = () => {
    setHotelDataState({});
    try {
      localStorage.removeItem("zythera_hotel_data");
    } catch {}
  };

  return (
    <HotelDataContext.Provider value={{ hotelData, setHotelData, hasData, clearData }}>
      {children}
    </HotelDataContext.Provider>
  );
}

export function useHotelData() {
  const ctx = useContext(HotelDataContext);
  if (!ctx) throw new Error("useHotelData must be used within HotelDataProvider");
  return ctx;
}
