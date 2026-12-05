package com.senai.ecommerce.api;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.web.servlet.MockMvc;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;
@SpringBootTest(properties = "spring.datasource.url=jdbc:h2:mem:api;DB_CLOSE_DELAY=-1")
@AutoConfigureMockMvc
class ApiTest {
 @Autowired MockMvc mvc;
 private static final String JSON="application/json";
 @Test void produtosCrud() throws Exception {
  String produto="{\"codigo\":\"p1\",\"nome\":\"Mouse\",\"preco\":90,\"estoque\":5}";
  mvc.perform(post("/produtos").contentType(JSON).content(produto)).andExpect(status().isCreated()).andExpect(header().string("Location","/produtos/p1"));
  mvc.perform(get("/produtos/p1")).andExpect(status().isOk()).andExpect(jsonPath("$.estoque").value(5));
  mvc.perform(get("/produtos")).andExpect(status().isOk());
  mvc.perform(post("/produtos").contentType(JSON).content(produto)).andExpect(status().isConflict());
  mvc.perform(put("/produtos/p1").contentType(JSON).content(produto.replace("90","95"))).andExpect(status().isOk()).andExpect(jsonPath("$.preco").value(95));
  mvc.perform(delete("/produtos/p1")).andExpect(status().isNoContent());
  mvc.perform(get("/produtos/p1")).andExpect(status().isNotFound());
  mvc.perform(post("/produtos").contentType(JSON).content("{}")).andExpect(status().isBadRequest());
  mvc.perform(post("/produtos").contentType(JSON).content("{")).andExpect(status().isBadRequest());
 }
 @Test void ajustaEstoqueSemAceitarSaldoNegativo() throws Exception {
  String produto = "{\"codigo\":\"ajuste-1\",\"nome\":\"Mouse\",\"preco\":90,\"estoque\":0}";
  mvc.perform(post("/produtos").contentType(JSON).content(produto)).andExpect(status().isCreated());
  String url = "/produtos/ajuste-1/estoque";
  mvc.perform(patch(url).contentType(JSON).content("{\"delta\":-1}")).andExpect(status().isBadRequest());
  mvc.perform(patch(url).contentType(JSON).content("{\"delta\":1}"))
      .andExpect(status().isOk()).andExpect(jsonPath("$.estoque").value(1));
  mvc.perform(patch(url).contentType(JSON).content("{\"delta\":-1}"))
      .andExpect(status().isOk()).andExpect(jsonPath("$.estoque").value(0));
  mvc.perform(get("/produtos/ajuste-1")).andExpect(jsonPath("$.estoque").value(0));
 }
 @Test void fluxoPedido() throws Exception {
  String cliente="{\"nome\":\"Cliente Demo\",\"cpf\":\"00000000000\",\"email\":\"demo@example.invalid\",\"endereco\":{\"cep\":\"00000000\",\"rua\":\"Demo\",\"numero\":\"1\",\"bairro\":\"Demo\",\"cidade\":\"Demo\",\"estado\":\"SP\"}}";
  mvc.perform(post("/clientes").contentType(JSON).content(cliente)).andExpect(status().isCreated());
  mvc.perform(get("/clientes")).andExpect(status().isOk());
  mvc.perform(get("/clientes/00000000000")).andExpect(status().isOk());
  mvc.perform(put("/clientes/00000000000").contentType(JSON).content(cliente)).andExpect(status().isOk());
  mvc.perform(post("/produtos").contentType(JSON).content("{\"codigo\":\"p2\",\"nome\":\"Teclado\",\"preco\":200,\"estoque\":5}")).andExpect(status().isCreated());
  mvc.perform(post("/pedidos").contentType(JSON).content("{\"numero\":\"o1\",\"cpf\":\"00000000000\"}")).andExpect(status().isCreated());
  mvc.perform(post("/pedidos/o1/itens").contentType(JSON).content("{\"codigo\":\"p2\",\"quantidade\":99}")).andExpect(status().isConflict());
  mvc.perform(post("/pedidos/o1/itens").contentType(JSON).content("{\"codigo\":\"p2\",\"quantidade\":2}")).andExpect(status().isOk());
  mvc.perform(delete("/pedidos/o1/itens/p2")).andExpect(status().isOk());
  mvc.perform(post("/pedidos/o1/itens").contentType(JSON).content("{\"codigo\":\"p2\",\"quantidade\":1}")).andExpect(status().isOk());
  mvc.perform(get("/pedidos")).andExpect(status().isOk());
  mvc.perform(get("/pedidos/o1")).andExpect(status().isOk());
  mvc.perform(get("/clientes/00000000000/pedidos")).andExpect(status().isOk());
  mvc.perform(post("/pedidos/o1/pagamento").contentType(JSON).content("{\"metodo\":\"BOLETO\"}")).andExpect(status().isConflict());
  mvc.perform(post("/pedidos/o1/pagamento").contentType(JSON).content("{\"metodo\":\"PIX\"}")).andExpect(status().isOk()).andExpect(jsonPath("$.situacao").value("PAGO"));
  mvc.perform(delete("/clientes/00000000000")).andExpect(status().isConflict());
  mvc.perform(delete("/pedidos/o1")).andExpect(status().isConflict());
  mvc.perform(post("/pedidos/o1/cancelamento")).andExpect(status().isOk());
  mvc.perform(post("/pedidos").contentType(JSON).content("{\"numero\":\"o2\",\"cpf\":\"00000000000\"}")).andExpect(status().isCreated());
  mvc.perform(delete("/pedidos/o2")).andExpect(status().isNoContent());
 }
}