FROM rust:alpine

RUN apk add \
  build-base \
  webkit2gtk-6.0 \
  curl \
  wget \
  file \
  openssl \
  libayatana-appindicator-dev \
  librsvg \
  bash

RUN curl -fsSL https://bun.sh/install | bash

RUN adduser -D -s /bin/bash ciuser
USER ciuser
WORKDIR /home/ciuser

CMD ["bash"]