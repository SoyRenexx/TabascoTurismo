import bcrypt from 'bcryptjs';

async function test() {
  const password = 'password123';
  const existingHash = '$2a$10$X8T.C6KmgP35/Qh1XW0oee6TefqC0y1hU85W0V1hG6pI.lK7u7aOa';
  
  const match = await bcrypt.compare(password, existingHash);
  console.log(`¿Coincide la contraseña "${password}" con el hash actual?:`, match);
  
  const salt = await bcrypt.genSalt(10);
  const newHash = await bcrypt.hash(password, salt);
  console.log(`Nuevo hash generado para "${password}":`, newHash);
}

test();
