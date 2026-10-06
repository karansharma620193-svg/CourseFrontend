import React, { useEffect, useState } from "react";
import api from "../api/api";
import JanuaryHome from "./JanuaryHome";
import DecemberHome from "./DecemberHome";
import NovemberHome from "./NovemberHome";
import FebruaryHome from "./FebruaryHome";
import MarchHome from "./MarchHome";
import AprilHome from "./AprilHome";
import MayHome from "./MayHome";
import JuneHome from "./JuneHome";
import JulyHome from "./JulyHome";
import AugustHome from "./AugustHome";
import SeptemberHome from "./SeptemberHome";
import OctoberHome from "./OctoberHome";

const Dashboard = () => {
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const res = await api.get("/auth/check");
        setUser(res.data.user);
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, []);

  if (loading) {
    return <div className="p-8 text-center">Loading dashboard...</div>;
  }

  // ✅ IMPORTANT: no toLowerCase()
  const month = user?.month?.trim();

  console.log("MONTH USED IN SWITCH:", month);

  switch (month) {
    case "January":
      return <JanuaryHome />;
    case "February":
      return <FebruaryHome />;
    case "March":
      return <MarchHome />;
    case "April":
      return <AprilHome />;
    case "May":
      return <MayHome />;
    case "June":
      return <JuneHome />;
    case "July":
      return <JulyHome />;
    case "August":
      return <AugustHome />;
    case "September":
      return <SeptemberHome />;
    case "October":
      return <OctoberHome />;
    case "December":
      return <DecemberHome />;
    case "November":
      return <NovemberHome />;
    default:
      return (
        <div className="p-8 text-center text-red-500">
          You are not enrolled in any active cohort.
        </div>
      );
  }
};

export default Dashboard;
