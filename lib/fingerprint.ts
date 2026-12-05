// lib/device-fingerprint.ts
import { createHash } from 'crypto';
import * as UAParserModule from 'ua-parser-js';

// Get the UAParser class from the namespace
const UAParser = UAParserModule.UAParser;

export interface DeviceInfo {
  fingerprint: string;
  name: string;
  ip: string;
}

export async function getDeviceInfo(req: Request): Promise<DeviceInfo> {
  // Get IP address (handling proxies)
  const forwardedFor = req.headers.get('x-forwarded-for');
  const realIp = req.headers.get('x-real-ip');
  const ip = forwardedFor?.split(',')[0] || realIp || 'unknown';
  
  // Get user agent
  const userAgent = req.headers.get('user-agent') || 'unknown';
  
  // Parse user agent for device name - now this works
  const parser = new UAParser(userAgent);
  const browser = parser.getBrowser();
  const os = parser.getOS();
  const device = parser.getDevice();
  
  // Create device name
  const deviceName = [
    device.vendor || '',
    device.model || '',
    browser.name || 'Browser',
    'on',
    os.name || 'Unknown OS'
  ].filter(Boolean).join(' ');
  
  // Get additional fingerprinting data
  const acceptLanguage = req.headers.get('accept-language') || 'unknown';
  const acceptEncoding = req.headers.get('accept-encoding') || 'unknown';
  
  // Create fingerprint components
  const fingerprintComponents = [
    userAgent,
    acceptLanguage,
    acceptEncoding,
    ip // Consider adding IP to fingerprint for better uniqueness
  ].join('|');
  
  // Generate hash
  const fingerprint = createHash('sha256')
    .update(fingerprintComponents)
    .digest('hex');
  
  return {
    fingerprint,
    name: deviceName.trim() || 'Unknown Device',
    ip
  };
}