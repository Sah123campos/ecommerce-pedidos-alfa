package com.senai.ecommerce.api;
import com.senai.ecommerce.servico.PedidoServico;
import com.senai.ecommerce.excecao.ECommerceException;
import com.senai.ecommerce.modelo.pagamento.*;
import com.senai.ecommerce.api.Contratos.*;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.ResponseEntity;
import java.net.URI;
import java.time.LocalDate;
import java.util.List;
@RestController @RequestMapping("/pedidos")
public class PedidoController {
 private final PedidoServico s;private final Object lock;
 public PedidoController(PedidoServico s,@Qualifier("travaApi") Object lock){this.s=s;this.lock=lock;}
 @GetMapping public List<PedidoResponse> listar(){synchronized(lock){return s.listarTodos().stream().map(PedidoResponse::de).toList();}}
 @GetMapping("/{id}") public PedidoResponse buscar(@PathVariable String id)throws ECommerceException{synchronized(lock){return PedidoResponse.de(s.buscar(id));}}
 @PostMapping public ResponseEntity<PedidoResponse> criar(@Valid @RequestBody PedidoRequest r)throws ECommerceException{synchronized(lock){return ResponseEntity.created(URI.create("/pedidos/"+r.numero())).body(PedidoResponse.de(s.criar(r.numero(),r.cpf())));}}
 @PostMapping("/{id}/itens") public PedidoResponse item(@PathVariable String id,@Valid @RequestBody ItemRequest r)throws ECommerceException{synchronized(lock){return PedidoResponse.de(s.adicionarItem(id,r.codigo(),r.quantidade()));}}
 @DeleteMapping("/{id}/itens/{codigo}") public PedidoResponse remover(@PathVariable String id,@PathVariable String codigo)throws ECommerceException{synchronized(lock){return PedidoResponse.de(s.removerItem(id,codigo));}}
 @PostMapping("/{id}/pagamento") public PedidoResponse pagar(@PathVariable String id,@Valid @RequestBody PagamentoRequest r)throws ECommerceException{synchronized(lock){var total=s.buscar(id).calcularValorTotal();var forma=switch(r.metodo()){case PIX -> new Pix(total,"DEMO");case CARTAO -> new CartaoCredito(total,"DEMO",r.parcelas()==null?1:r.parcelas());case BOLETO -> new Boleto(total,LocalDate.now().plusDays(3));};return PedidoResponse.de(s.pagar(id,forma));}}
 @PostMapping("/{id}/cancelamento") public PedidoResponse cancelar(@PathVariable String id)throws ECommerceException{synchronized(lock){return PedidoResponse.de(s.cancelar(id));}}
 @DeleteMapping("/{id}") public ResponseEntity<Void> excluir(@PathVariable String id)throws ECommerceException{synchronized(lock){s.excluir(id);return ResponseEntity.noContent().build();}}
}