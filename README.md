# Examen AD — API de Países + PBX VoIP en Docker

**Autor:** Marcelo Navarro
**Materia:** Aplicaciones Distribuidas
**Tenoclogo Universitario:** Tecnológico Universitario Rumiñahui
**Fecha:** 14/12/2026

Sistema distribuido compuesto por una API REST de gestión de países (Node + MySQL)
y un PBX VoIP (Asterisk), ambos orquestados con Docker Compose en una red interna,
con un frontend HTML/JS que corre en el host (fuera de Docker).

---

## 1. Arquitectura

```mermaid
graph TB
    subgraph Host["Host (Windows 192.168.1.3)"]
        FE["Frontend<br/>Live Server :5500"]
        MS["MicroSIP<br/>ext. 1001"]
    end
    subgraph Docker["Docker Compose — red_interna"]
        BE["backend<br/>Node/Express :3000"]
        DB["db<br/>MySQL 8.0.32 :3306"]
        AS["asterisk<br/>Asterisk 20 :5060/udp"]
    end
    LP["Linphone<br/>ext. 2001 (celular)"]

    FE -->|HTTP + CORS| BE
    BE -->|Knex/Objection| DB
    MS -->|SIP/RTP UDP| AS
    LP -->|SIP/RTP UDP| AS
    AS -.->|red_interna| DB