FROM node:22-alpine

WORKDIR /app

COPY package.json LICENSE README.md SKILL.md server.json smithery.yaml glama.json ./
COPY bin ./bin
COPY src ./src

USER node

ENTRYPOINT ["node", "./bin/hedraup-mcp.mjs"]
