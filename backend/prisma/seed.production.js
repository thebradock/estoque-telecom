const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();

async function main() {
  const produtos = [
    {
      nome: "ONU GPON",
      codigo: "ONU-001",
      categoria: "Equipamento",
      unidade: "unidade",
      estoque_minimo: 10,
    },
    {
      nome: "Roteador Wi-Fi",
      codigo: "ROT-001",
      categoria: "Equipamento",
      unidade: "unidade",
      estoque_minimo: 5,
    },
    {
      nome: "Cabo Fibra Optica 100m",
      codigo: "CAB-001",
      categoria: "Cabo",
      unidade: "metro",
      estoque_minimo: 20,
    },
    {
      nome: "Conector SC/APC",
      codigo: "CON-001",
      categoria: "Conector",
      unidade: "unidade",
      estoque_minimo: 50,
    },
    {
      nome: "Fonte 12V 2A",
      codigo: "FON-001",
      categoria: "Fonte",
      unidade: "unidade",
      estoque_minimo: 15,
    },
  ];

  for (const produto of produtos) {
    await prisma.produto.upsert({
      where: { codigo: produto.codigo },
      update: {
        nome: produto.nome,
        categoria: produto.categoria,
        unidade: produto.unidade,
        estoque_minimo: produto.estoque_minimo,
      },
      create: produto,
    });
  }

  const adminSenhaHash = await bcrypt.hash("admin123", 10);
  const tecnicoSenhaHash = await bcrypt.hash("tecnico123", 10);

  await prisma.usuario.upsert({
    where: { email: "admin@telecom.com" },
    update: {
      nome: "Administrador",
      perfil: "admin",
      ativo: true,
    },
    create: {
      nome: "Administrador",
      email: "admin@telecom.com",
      senha_hash: adminSenhaHash,
      perfil: "admin",
      ativo: true,
    },
  });

  await prisma.usuario.upsert({
    where: { email: "tecnico@telecom.com" },
    update: {
      nome: "Joao Tecnico",
      perfil: "tecnico",
      ativo: true,
    },
    create: {
      nome: "Joao Tecnico",
      email: "tecnico@telecom.com",
      senha_hash: tecnicoSenhaHash,
      perfil: "tecnico",
      ativo: true,
    },
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
