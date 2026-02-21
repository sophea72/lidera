# Can't Open the App in the Browser

If the dev server shows "Ready" but you can't open http://localhost:3000, try these steps in order.

---

## 1. Try these URLs (on the same PC)

Open your browser and try **one at a time**:

- **http://localhost:3000**
- **http://127.0.0.1:3000**
- **http://0.0.0.0:3000** (may not work in browser; use the ones above)

Use the one that loads.

---

## 2. Allow the app through Windows Firewall

Port 3000 might be blocked. Run **PowerShell as Administrator** and execute:

```powershell
New-NetFirewallRule -DisplayName "Next.js LIDERA" -Direction Inbound -LocalPort 3000 -Protocol TCP -Action Allow
```

Then try opening **http://localhost:3000** or **http://127.0.0.1:3000** again.

---

## 3. Open from another device (same network)

If you're on a **server, VM, or another PC** and want to use the browser on your **phone or laptop**:

1. Stop the dev server (Ctrl+C in the terminal).
2. Start it with:
   ```bash
   npm run dev
   ```
   (The project is already set to listen on all interfaces with `--hostname 0.0.0.0`.)

3. Find this machine's IP address. In **PowerShell**:
   ```powershell
   (Get-NetIPAddress -AddressFamily IPv4 | Where-Object { $_.InterfaceAlias -notmatch 'Loopback' } | Select-Object -First 1).IPAddress
   ```
   Or run `ipconfig` and use the **IPv4 Address** of your active adapter (e.g. 192.168.1.100).

4. On your **phone or laptop** (same Wi‑Fi/network), open the browser and go to:
   **http://YOUR_IP:3000**  
   Example: **http://192.168.1.100:3000**

5. If it still doesn’t load, add the firewall rule from step 2, then try again.

---

## 4. Check if the server is actually listening

In PowerShell (on the same machine where the server runs):

```powershell
Test-NetConnection -ComputerName 127.0.0.1 -Port 3000
```

If **TcpTestSucceeded** is **True**, the app is listening. Then:

- Use **http://127.0.0.1:3000** in a browser on this PC, or  
- Use **http://YOUR_IP:3000** from another device (after step 3).

---

## 5. No browser on this machine

If there is no browser installed (e.g. Windows Server Core):

- Use **Remote Desktop** and open the browser on your client PC with **http://SERVER_IP:3000**, or  
- Use **port forwarding**: connect with SSH/RDP and forward port 3000 to your local machine, then open **http://localhost:3000** on your local browser.

---

## Quick reference

| Situation                    | What to do                                      |
|----------------------------|--------------------------------------------------|
| Same PC, have browser      | Open http://localhost:3000 or http://127.0.0.1:3000 |
| Connection refused / blank  | Run firewall rule (step 2), try 127.0.0.1        |
| Browser on another device  | Use http://THIS_PC_IP:3000 (step 3)              |
| No browser on this machine | Open from another device or use port forwarding |
