FROM andrius/asterisk:20

# Copiar configs a una carpeta SEGURA (fuera del VOLUME /etc/asterisk)
COPY pjsip.conf /opt/conf/pjsip.conf
COPY extensions.conf /opt/conf/extensions.conf
COPY rtp.conf /opt/conf/rtp.conf

# Copiar y hacer ejecutable el entrypoint
COPY entrypoint.sh /usr/local/bin/entrypoint.sh
RUN chmod +x /usr/local/bin/entrypoint.sh

# Usar nuestro entrypoint personalizado
ENTRYPOINT ["/usr/local/bin/entrypoint.sh"]