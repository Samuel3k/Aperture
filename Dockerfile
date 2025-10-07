FROM rust:alpine

RUN apk add --no-cache \
  build-base \
  webkit2gtk-4.1 \
  curl \
  wget \
  file \
  openssl \
  libayatana-appindicator-dev \
  librsvg \
  bash \
  libsoup3-dev \
  glib-dev \
  pkgconf


RUN adduser -D -s /bin/bash ciuser
USER ciuser
RUN curl -fsSL https://bun.sh/install | bash

ENV BUN_INSTALL="/home/ciuser/.bun"
ENV PATH="$BUN_INSTALL/bin:$PATH"

WORKDIR /home/ciuser

CMD ["bash"]