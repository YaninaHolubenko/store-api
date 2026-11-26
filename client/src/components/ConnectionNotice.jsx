import React, { useEffect, useState } from "react";
import { SERVER_ERROR_MESSAGE } from "../api";
import Button from "./ui/Button";
import alertStyles from "./ui/Alert.module.css";
import styles from "./ConnectionNotice.module.css";

const ConnectionNotice = () => {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [isServerAvailable, setIsServerAvailable] = useState(true);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    const handleServerStatus = (event) => setIsServerAvailable(event.detail);

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    window.addEventListener("server-status", handleServerStatus);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
      window.removeEventListener("server-status", handleServerStatus);
    };
  }, []);

  if (!isOnline) {
    return (
      <div className={styles.wrapper}>
        <div className={`${alertStyles.alert} ${alertStyles.warning}`} role="alert">
          You are offline. Some data and images may not load until your connection is back.
        </div>
      </div>
    );
  }

  if (!isServerAvailable) {
    return (
      <div className={styles.wrapper}>
        <div
          className={`${alertStyles.alert} ${alertStyles.error} ${styles.serverAlert}`}
          role="alert"
        >
          <span>{SERVER_ERROR_MESSAGE}</span>
          <Button variant="secondary" size="small" onClick={() => window.location.reload()}>
            Reload page
          </Button>
        </div>
      </div>
    );
  }

  return null;
};

export default ConnectionNotice;
