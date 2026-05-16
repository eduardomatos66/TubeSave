FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

# We can run next dev for development or build for production
# For simplicity, we'll run dev, or build and start. Let's do dev so it's easier to change code.
# CMD ["npm", "run", "dev"]
# Or production:
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
