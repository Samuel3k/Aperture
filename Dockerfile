FROM rust:bookworm

RUN apt-get update && apt-get install -y \
  build-essential \
  libwebkit2gtk-4.1-dev \
  libayatana-appindicator3-dev \
  librsvg2-dev \
  libsoup-3.0-dev \
  curl \
  wget \
  file \
  bash \
  pkg-config \
  libssl-dev \
  nodejs \
  npm \
  && rm -rf /var/lib/apt/lists/*

RUN adduser --disabled-password --gecos "" ciuser
USER ciuser

RUN curl -fsSL https://bun.sh/install | bash

ENV BUN_INSTALL="/home/ciuser/.bun"
ENV PATH="$BUN_INSTALL/bin:$PATH"

WORKDIR /home/ciuser

CMD ["bash"]