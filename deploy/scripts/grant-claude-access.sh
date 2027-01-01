#!/usr/bin/env bash
# Run on the VM: sudo bash grant-claude-access.sh '<ssh public key>'
# Installs Tailscale and creates the 'claude-ops' SSH user with TEMPORARY full
# root (passwordless sudo). Remove that afterwards:
#   sudo rm /etc/sudoers.d/90-claude-ops          # drop root
#   sudo deluser --remove-home claude-ops         # revoke entirely
set -euo pipefail

PUBLIC_KEY=${1:?"Usage: sudo bash grant-claude-access.sh '<ssh public key>'"}
USER_NAME='claude-ops'

[ "$EUID" -eq 0 ] || { echo "Run with sudo" >&2; exit 1; }

if ! command -v sshd >/dev/null 2>&1; then
  apt-get update -qq && apt-get install -y openssh-server
fi
systemctl enable --now ssh

if ! command -v tailscale >/dev/null 2>&1; then
  installer=$(mktemp)
  curl -fsSL https://tailscale.com/install.sh -o "$installer"
  sh "$installer"
  rm -f "$installer"
fi

id "$USER_NAME" >/dev/null 2>&1 || adduser --disabled-password --gecos '' "$USER_NAME"
usermod -aG adm "$USER_NAME"
install -d -m 700 -o "$USER_NAME" -g "$USER_NAME" "/home/$USER_NAME/.ssh"
echo "$PUBLIC_KEY" > "/home/$USER_NAME/.ssh/authorized_keys"
chown "$USER_NAME:$USER_NAME" "/home/$USER_NAME/.ssh/authorized_keys"
chmod 600 "/home/$USER_NAME/.ssh/authorized_keys"

sudoers=$(mktemp)
echo "$USER_NAME ALL=(ALL) NOPASSWD:ALL" > "$sudoers"
visudo -cf "$sudoers"
install -m 440 "$sudoers" /etc/sudoers.d/90-claude-ops
rm -f "$sudoers"

tailscale up --hostname=portfolio-vm
ufw allow in on tailscale0 to any port 22 proto tcp

echo
echo "Tailscale IP: $(tailscale ip -4)"
echo "Disable key expiry for 'portfolio-vm' in the Tailscale admin console."
echo "Password SSH login: $(sshd -T | awk '$1 == "passwordauthentication" {print $2}') (should be 'no')"
