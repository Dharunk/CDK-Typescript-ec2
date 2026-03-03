#!/bin/bash
set -x

# Log everything
exec > /var/log/userdata.log 2>&1

# Detect OS
OS=$(cat /etc/os-release | grep "^NAME=")

if echo "$OS" | grep -q "Amazon Linux 2"; then
  amazon-linux-extras enable php8.0
  yum clean metadata
  yum install -y httpd php php-mysqlnd mariadb105-server wget tar
else
  dnf install -y httpd php php-mysqlnd mariadb105-server wget tar
fi

# Start services
systemctl enable httpd mariadb
systemctl start httpd mariadb

# WordPress install
cd /var/www/html || exit 1
wget https://wordpress.org/latest.tar.gz
tar -xzf latest.tar.gz
rm -f latest.tar.gz

# Permissions
chown -R apache:apache /var/www/html/wordpress
chmod -R 755 /var/www/html/wordpress

# Restart Apache
systemctl restart httpd
