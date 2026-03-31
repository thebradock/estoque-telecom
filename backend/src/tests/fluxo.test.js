process.env.DATABASE_URL = "file:./test.db";

const fs = require("fs");
const path = require("path");
const request = require("supertest");

const backendRoot = path.resolve(__dirname, "..", "..");
const prismaDevDbPath = path.join(backendRoot, "prisma", "dev.db");
const prismaDbPath = path.join(backendRoot, "prisma", "test.db");

let app;
let rootPrisma;
let srcPrisma;
let token;

function withAuth(requestBuilder) {
  return requestBuilder.set("Authorization", `Bearer ${token}`);
}

describe("Fluxo completo da API", () => {
  let produtoPrincipalId;
  let produtoSemSaidaId;

  beforeAll(async () => {
    if (fs.existsSync(prismaDbPath)) {
      fs.rmSync(prismaDbPath, { force: true });
    }

    fs.copyFileSync(prismaDevDbPath, prismaDbPath);

    app = require("../../server");
    rootPrisma = require("../../lib/prisma");
    srcPrisma = require("../prisma");

    await rootPrisma.pedidoItem.deleteMany();
    await rootPrisma.pedido.deleteMany();
    await rootPrisma.movimentacao.deleteMany();
    await rootPrisma.produto.deleteMany();
  });

  beforeEach(async () => {
    const loginResponse = await request(app).post("/api/auth/login").send({
      email: "admin@telecom.com",
      senha: "admin123",
    });

    token = loginResponse.body.token;
  });

  afterAll(async () => {
    if (rootPrisma) {
      await rootPrisma.$disconnect();
    }

    if (srcPrisma) {
      await srcPrisma.$disconnect();
    }

    if (fs.existsSync(prismaDbPath)) {
      fs.rmSync(prismaDbPath, { force: true });
    }
  });

  describe("Grupo 1 - Produtos", () => {
    test("Deve retornar 401 ao acessar rota protegida sem token", async () => {
      const response = await request(app).get("/api/produtos");

      expect(response.status).toBe(401);
      expect(response.body.erro).toBe("Token de autenticação não fornecido.");
    });

    test("Deve criar um produto com sucesso (status 201)", async () => {
      const response = await withAuth(request(app).post("/api/produtos")).send({
        nome: "ONU Teste",
        codigo: "TEST-ONU-001",
        categoria: "Equipamento",
        estoque_minimo: 2,
      });

      expect(response.status).toBe(201);
      expect(response.body.codigo).toBe("TEST-ONU-001");
      produtoPrincipalId = response.body.id;
    });

    test("Deve retornar 409 ao criar produto com SKU duplicado", async () => {
      const response = await withAuth(request(app).post("/api/produtos")).send({
        nome: "ONU Repetida",
        codigo: "TEST-ONU-001",
        categoria: "Equipamento",
        estoque_minimo: 0,
      });

      expect(response.status).toBe(409);
      expect(response.body.erro).toBe("Ja existe um produto com este codigo SKU.");
    });

    test("Deve retornar 400 ao criar produto com estoque_minimo negativo", async () => {
      const response = await withAuth(request(app).post("/api/produtos")).send({
        nome: "Produto Invalido",
        codigo: "TEST-NEG-001",
        categoria: "Equipamento",
        estoque_minimo: -1,
      });

      expect(response.status).toBe(400);
      expect(response.body.erro).toBe(
        "Estoque minimo deve ser um numero inteiro maior ou igual a zero."
      );
    });

    test("Deve listar produtos e retornar o produto criado", async () => {
      const response = await withAuth(request(app).get("/api/produtos"));

      expect(response.status).toBe(200);
      expect(response.body.some((produto) => produto.id === produtoPrincipalId)).toBe(true);
    });

    test("Deve atualizar um produto com sucesso", async () => {
      const response = await withAuth(request(app).put(`/api/produtos/${produtoPrincipalId}`)).send({
        nome: "ONU Teste Atualizada",
        codigo: "TEST-ONU-001",
        categoria: "Equipamento",
        estoque_minimo: 2,
      });

      expect(response.status).toBe(200);
      expect(response.body.nome).toBe("ONU Teste Atualizada");
    });

    test("Deve retornar 404 ao buscar produto inexistente", async () => {
      const response = await withAuth(request(app).get("/api/produtos/999999"));

      expect(response.status).toBe(404);
    });

    test("Deve retornar os dados do usuario logado em /api/auth/me", async () => {
      const response = await withAuth(request(app).get("/api/auth/me"));

      expect(response.status).toBe(200);
      expect(response.body.email).toBe("admin@telecom.com");
      expect(response.body.perfil).toBe("admin");
    });
  });

  describe("Grupo 2 - Movimentacoes", () => {
    test("Deve registrar uma entrada com sucesso (status 201)", async () => {
      const response = await withAuth(request(app).post("/api/movimentacoes")).send({
        produto_id: produtoPrincipalId,
        tipo: "entrada",
        quantidade: 10,
        responsavel: "",
      });

      expect(response.status).toBe(201);
      expect(response.body.quantidade).toBe(10);
    });

    test("Deve registrar outra entrada e acumular estoque", async () => {
      const response = await withAuth(request(app).post("/api/movimentacoes")).send({
        produto_id: produtoPrincipalId,
        tipo: "entrada",
        quantidade: 5,
        responsavel: "",
      });

      expect(response.status).toBe(201);

      const estoque = await withAuth(request(app).get(`/api/produtos/${produtoPrincipalId}/estoque`));
      expect(estoque.body.estoque_atual).toBe(15);
    });

    test("Deve registrar uma saida valida com responsavel", async () => {
      const response = await withAuth(request(app).post("/api/movimentacoes")).send({
        produto_id: produtoPrincipalId,
        tipo: "saida",
        quantidade: 4,
        responsavel: "Tecnico A",
      });

      expect(response.status).toBe(201);
      expect(response.body.tipo).toBe("saida");
    });

    test("Deve preencher responsavel automaticamente ao registrar saida sem responsavel", async () => {
      const response = await withAuth(request(app).post("/api/movimentacoes")).send({
        produto_id: produtoPrincipalId,
        tipo: "saida",
        quantidade: 1,
        responsavel: "   ",
      });

      expect(response.status).toBe(201);
      expect(response.body.responsavel).toBe("Administrador");
    });

    test("Deve retornar 400 ao tentar saida com quantidade maior que estoque", async () => {
      const response = await withAuth(request(app).post("/api/movimentacoes")).send({
        produto_id: produtoPrincipalId,
        tipo: "saida",
        quantidade: 999,
        responsavel: "Tecnico A",
      });

      expect(response.status).toBe(400);
      expect(response.body.erro).toContain("Estoque insuficiente");
    });

    test("Deve retornar 400 ao usar tipo invalido", async () => {
      const response = await withAuth(request(app).post("/api/movimentacoes")).send({
        produto_id: produtoPrincipalId,
        tipo: "ajuste",
        quantidade: 1,
        responsavel: "Tecnico A",
      });

      expect(response.status).toBe(400);
      expect(response.body.erro).toBe("Tipo invalido. Use 'entrada' ou 'saida'.");
    });

    test("Deve listar movimentacoes filtradas por produto_id", async () => {
      const response = await withAuth(
        request(app).get(`/api/movimentacoes?produto_id=${produtoPrincipalId}`)
      );

      expect(response.status).toBe(200);
      expect(response.body).toHaveLength(4);
    });
  });

  describe("Grupo 3 - Estoque e previsao", () => {
    test("Deve retornar estoque_atual correto apos entradas e saidas", async () => {
      const response = await withAuth(request(app).get(`/api/produtos/${produtoPrincipalId}/estoque`));

      expect(response.status).toBe(200);
      expect(response.body.estoque_atual).toBe(10);
    });

    test("Deve retornar dias_restantes como null se nao houver saidas", async () => {
      const produtoResponse = await withAuth(request(app).post("/api/produtos")).send({
        nome: "Cabo Teste",
        codigo: "TEST-CAB-001",
        categoria: "Cabo",
        estoque_minimo: 1,
      });

      produtoSemSaidaId = produtoResponse.body.id;

      await withAuth(request(app).post("/api/movimentacoes")).send({
        produto_id: produtoSemSaidaId,
        tipo: "entrada",
        quantidade: 12,
        responsavel: "",
      });

      const response = await withAuth(request(app).get(`/api/produtos/${produtoSemSaidaId}/estoque`));

      expect(response.status).toBe(200);
      expect(response.body.dias_restantes).toBeNull();
    });

    test("Deve calcular dias_restantes quando ha saidas registradas", async () => {
      const response = await withAuth(request(app).get(`/api/produtos/${produtoPrincipalId}/estoque`));

      expect(response.status).toBe(200);
      expect(response.body.dias_restantes).not.toBeNull();
      expect(response.body.consumo_diario).toBeGreaterThan(0);
    });
  });

  describe("Grupo 4 - Alertas", () => {
    test("Deve retornar array vazio quando nenhum produto esta critico", async () => {
      const response = await withAuth(request(app).get("/api/alertas"));

      expect(response.status).toBe(200);
      expect(response.body).toEqual([]);
    });

    test("Deve retornar produto critico quando estoque_atual <= estoque_minimo", async () => {
      await withAuth(request(app).put(`/api/produtos/${produtoPrincipalId}`)).send({
        nome: "ONU Teste Atualizada",
        codigo: "TEST-ONU-001",
        categoria: "Equipamento",
        estoque_minimo: 11,
      });

      const response = await withAuth(request(app).get("/api/alertas"));
      const alerta = response.body.find((item) => item.produto_id === produtoPrincipalId);

      expect(response.status).toBe(200);
      expect(alerta).toBeDefined();
      expect(alerta.critico).toBe(true);
    });

    test("Deve incluir o campo motivo no alerta", async () => {
      const response = await withAuth(request(app).get("/api/alertas"));
      const alerta = response.body.find((item) => item.produto_id === produtoPrincipalId);

      expect(alerta.motivo).toBeTruthy();
    });
  });

  describe("Grupo 5 - Dashboard", () => {
    test("Deve retornar total_produtos correto", async () => {
      const response = await withAuth(request(app).get("/api/dashboard"));

      expect(response.status).toBe(200);
      expect(response.body.total_produtos).toBe(2);
    });

    test("Deve retornar total_itens_criticos correto", async () => {
      const dashboard = await withAuth(request(app).get("/api/dashboard"));
      const alertas = await withAuth(request(app).get("/api/alertas"));

      expect(dashboard.body.total_itens_criticos).toBe(alertas.body.length);
    });

    test("Deve retornar produtos_resumo com todos os campos esperados", async () => {
      const response = await withAuth(request(app).get("/api/dashboard"));
      const produto = response.body.produtos_resumo[0];

      expect(produto).toMatchObject({
        id: expect.any(Number),
        nome: expect.any(String),
        codigo: expect.any(String),
        categoria: expect.any(String),
        estoque_minimo: expect.any(Number),
        estoque_atual: expect.any(Number),
        consumo_diario: expect.any(Number),
        critico: expect.any(Boolean),
        motivo: expect.any(String),
      });
      expect(Object.prototype.hasOwnProperty.call(produto, "dias_restantes")).toBe(true);
    });

    test("Deve ordenar produtos criticos primeiro na lista", async () => {
      const response = await withAuth(request(app).get("/api/dashboard"));

      expect(response.body.produtos_resumo[0].critico).toBe(true);
    });
  });
});
