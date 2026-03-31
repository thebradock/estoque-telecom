const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();

async function main() {
  await prisma.pedidoItem.deleteMany();
  await prisma.pedido.deleteMany();
  await prisma.movimentacao.deleteMany();
  await prisma.usuario.deleteMany();
  await prisma.produto.deleteMany();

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

  await prisma.produto.createMany({
    data: produtos,
  });

  const adminSenhaHash = await bcrypt.hash("admin123", 10);
  const tecnicoSenhaHash = await bcrypt.hash("tecnico123", 10);

  await prisma.usuario.upsert({
    where: {
      email: "admin@telecom.com",
    },
    update: {},
    create: {
      nome: "Administrador",
      email: "admin@telecom.com",
      senha_hash: adminSenhaHash,
      perfil: "admin",
    },
  });

  await prisma.usuario.upsert({
    where: {
      email: "tecnico@telecom.com",
    },
    update: {},
    create: {
      nome: "João Técnico",
      email: "tecnico@telecom.com",
      senha_hash: tecnicoSenhaHash,
      perfil: "tecnico",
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
