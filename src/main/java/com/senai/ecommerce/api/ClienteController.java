package com.senai.ecommerce.api;
import com.senai.ecommerce.servico.*;
import com.senai.ecommerce.excecao.ECommerceException;
import com.senai.ecommerce.api.Contratos.*;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.ResponseEntity;
import java.net.URI;
import java.util.List;
@RestController @RequestMapping("/clientes")
public class ClienteController {
 private final ClienteServico s; private final PedidoServico p; private final Object lock;
 public ClienteController(ClienteServico s,PedidoServico p,@Qualifier("travaApi") Object lock){this.s=s;this.p=p;this.lock=lock;}
 @GetMapping public List<ClienteResponse> listar(){synchronized(lock){return s.listarTodos().stream().map(ClienteResponse::de).toList();}}
 @GetMapping("/{id}") public ClienteResponse buscar(@PathVariable String id)throws ECommerceException{synchronized(lock){return ClienteResponse.de(s.buscar(id));}}
 @GetMapping("/{id}/pedidos") public List<PedidoResponse> pedidos(@PathVariable String id)throws ECommerceException{synchronized(lock){s.buscar(id);return p.listarPorCliente(id).stream().map(PedidoResponse::de).toList();}}
 @PostMapping public ResponseEntity<ClienteResponse> criar(@Valid @RequestBody ClienteRequest r)throws ECommerceException{synchronized(lock){return ResponseEntity.created(URI.create("/clientes/"+r.cpf())).body(ClienteResponse.de(s.cadastrar(r.dominio())));}}
 @PutMapping("/{id}") public ClienteResponse atualizar(@PathVariable String id,@Valid @RequestBody ClienteRequest r)throws ECommerceException{synchronized(lock){if(!id.equals(r.cpf()))throw new IllegalArgumentException("CPF divergente");r.dominio();return ClienteResponse.de(s.atualizar(id,r.nome(),r.email(),r.telefone(),r.endereco().dominio()));}}
 @DeleteMapping("/{id}") public ResponseEntity<Void> excluir(@PathVariable String id)throws ECommerceException{synchronized(lock){s.excluir(id);return ResponseEntity.noContent().build();}}
}