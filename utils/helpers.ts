import { v4 as uuidv4 } from "uuid";

export function generateRegNumber(length = 5) {
  const letters = "abcdefghijklmnopqrstuvwxyz";
  let result = "";

  for (let i = 0; i < length; i++) {
    const randomIndex = Math.floor(Math.random() * letters.length);
    result += letters[randomIndex];
  }

  return result;
}


export function getDeviceId(): string {
  if (typeof window === "undefined") return "";
  const key = "cbt-device-id";
  let deviceId = localStorage.getItem(key);
  if (!deviceId) {
    deviceId = uuidv4();
    localStorage.setItem(key, deviceId);
  }
  return deviceId;
}
