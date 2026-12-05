package com.senai.ecommerce.api;
import com.senai.ecommerce.servico.ProdutoServico;
import com.senai.ecommerce.excecao.ECommerceException;
import com.senai.ecommerce.api.Contratos.*;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.ResponseEntity;
import java.net.URI;
import java.util.List;
@RestController @RequestMapping("/produtos")
public class ProdutoController {
 private final ProdutoServico s; private final Object lock;
 public ProdutoController(ProdutoServico s,@Qualifier("travaApi") Object lock){this.s=s;this.lock=lock;}
 @GetMapping public List<ProdutoResponse> listar(){synchronized(lock){return s.listarAtivos().stream().map(ProdutoResponse::de).toList();}}
 @GetMapping("/{id}") public ProdutoResponse buscar(@PathVariable String id)throws ECommerceException{synchronized(lock){return ProdutoResponse.de(s.buscar(id));}}
 @PostMapping public ResponseEntity<ProdutoResponse> criar(@Valid @RequestBody ProdutoRequest r)throws ECommerceException{synchronized(lock){return ResponseEntity.created(URI.create("/produtos/"+r.codigo())).body(ProdutoResponse.de(s.cadastrar(r.dominio())));}}
 @PutMapping("/{id}") public ProdutoResponse atualizar(@PathVariable String id,@Valid @RequestBody ProdutoRequest r)throws ECommerceException{synchronized(lock){if(!id.equals(r.codigo()))throw new IllegalArgumentException("Código divergente");r.dominio();s.atualizar(id,r.nome(),r.descricao(),r.preco());return ProdutoResponse.de(s.atualizarEstoque(id,r.estoque()));}}
 @PatchMapping("/{id}/estoque")
 public ProdutoResponse ajustarEstoque(@PathVariable String id, @RequestBody AjusteEstoque ajuste)
         throws ECommerceException {
     synchronized (lock) {
         return ProdutoResponse.de(s.ajustarEstoque(id, ajuste.delta()));
     }
 }

 public record AjusteEstoque(int delta) {}
 @DeleteMapping("/{id}") public ResponseEntity<Void> excluir(@PathVariable String id)throws ECommerceException{synchronized(lock){s.excluir(id);return ResponseEntity.noContent().build();}}
}