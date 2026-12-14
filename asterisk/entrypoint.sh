#!/bin/sh
cp -f /opt/conf/pjsip.conf /etc/asterisk/pjsip.conf
cp -f /opt/conf/extensions.conf /etc/asterisk/extensions.conf
cp -f /opt/conf/rtp.conf /etc/asterisk/rtp.conf
exec asterisk -fv