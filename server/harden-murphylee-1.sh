#!/usr/bin/env bash
# Murphylee server hardening — murphylee-1 (138.199.224.204)
# Key-only SSH, firewall, fail2ban, automatic security updates.
# Contains no secrets. Safe to re-run.
set -u
export DEBIAN_FRONTEND=noninteractive
echo "=== Murphylee hardening start ==="

timedatectl set-timezone Europe/London || true

apt-get update
apt-get install -y ufw fail2ban unattended-upgrades

# --- SSH: key only, no passwords over the network ---
mkdir -p /etc/ssh/sshd_config.d
cat > /etc/ssh/sshd_config.d/99-murphylee.conf <<'EOF'
PubkeyAuthentication yes
PasswordAuthentication no
KbdInteractiveAuthentication no
PermitRootLogin prohibit-password
EOF
if sshd -t; then
  systemctl restart ssh || systemctl restart sshd
  echo "SSHD_OK"
else
  echo "SSHD_CONFIG_ERROR - not restarted"
fi

# --- Firewall: only SSH, web and secure web open ---
ufw default deny incoming
ufw default allow outgoing
ufw allow 22/tcp
ufw allow 80/tcp
ufw allow 443/tcp
ufw --force enable
ufw status verbose

# --- Fail2ban: lock out repeated failed logins ---
cat > /etc/fail2ban/jail.local <<'EOF'
[sshd]
enabled = true
EOF
systemctl enable fail2ban || true
systemctl restart fail2ban || true
fail2ban-client status sshd || true

# --- Automatic security updates ---
cat > /etc/apt/apt.conf.d/20auto-upgrades <<'EOF'
APT::Periodic::Update-Package-Lists "1";
APT::Periodic::Unattended-Upgrade "1";
EOF
systemctl enable unattended-upgrades || true
systemctl start unattended-upgrades || true

echo "--- root authorized_keys ---"
cat /root/.ssh/authorized_keys || echo "NO KEYS FOUND"
echo "=== Murphylee hardening done ==="
