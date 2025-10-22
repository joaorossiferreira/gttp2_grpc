// backend/generate-certs.js
const fs = require('fs');
const { execSync } = require('child_process');

try {
  // Tenta usar OpenSSL se estiver disponível
  execSync('openssl version');
  console.log('OpenSSL encontrado! Gerando certificados...');
  execSync('openssl req -x509 -newkey rsa:4096 -nodes -keyout localhost-privkey.pem -out localhost-cert.pem -days 365 -subj "/CN=localhost"');
} catch (error) {
  console.log('OpenSSL não encontrado. Gerando certificados autoassinados com Node.js...');
  
  const selfSigned = require('selfsigned');
  const attrs = [{ name: 'commonName', value: 'localhost' }];
  const pems = selfSigned.generate(attrs, { days: 365, keySize: 4096 });
  
  fs.writeFileSync('localhost-privkey.pem', pems.private);
  fs.writeFileSync('localhost-cert.pem', pems.cert);
  
  console.log('✅ Certificados gerados com sucesso!');
}