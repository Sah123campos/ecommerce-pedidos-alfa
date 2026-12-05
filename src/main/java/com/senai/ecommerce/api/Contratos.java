package com.senai.ecommerce.api;
import com.senai.ecommerce.modelo.*;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.util.List;
public final class Contratos {
 private Contratos(){}
 public record ProdutoRequest(@NotBlank @Pattern(regexp="[A-Za-z0-9_-]+") String codigo,@NotBlank String nome,String descricao,@NotNull @Positive BigDecimal preco,@NotNull @PositiveOrZero Integer estoque){
  Produto dominio(){Produto p=new Produto(codigo,nome,preco.doubleValue(),estoque);p.setDescricao(descricao);return p;}
 }
 public record ProdutoResponse(String codigo,String nome,String descricao,double preco,int estoque,boolean ativo){
  static ProdutoResponse de(Produto p){return new ProdutoResponse(p.getCodigo(),p.getNome(),p.getDescricao(),p.getPreco(),p.getQuantidadeEmEstoque(),p.isAtivo());}
 }
 public record EnderecoRequest(@NotBlank String cep,@NotBlank String rua,@NotBlank String numero,@NotBlank String bairro,@NotBlank String cidade,@NotBlank String estado){
  Endereco dominio(){return new Endereco(cep,rua,numero,bairro,cidade,estado);}
 }
 public record ClienteRequest(@NotBlank String nome,@NotBlank @Pattern(regexp="[0-9]{11}") String cpf,@NotBlank @Email String email,String telefone,@Valid @NotNull EnderecoRequest endereco){
  Cliente dominio(){Cliente c=new Cliente(nome,cpf,email,endereco.dominio());c.setTelefone(telefone);return c;}
 }
 public record ClienteResponse(String nome,String cpf,String email){static ClienteResponse de(Cliente c){return new ClienteResponse(c.getNome(),c.getCpf(),c.getEmail());}}
 public record PedidoRequest(@NotBlank @Pattern(regexp="[A-Za-z0-9_-]+") String numero,@NotBlank @Pattern(regexp="[0-9]{11}") String cpf){}
 public record ItemRequest(@NotBlank String codigo,@NotNull @Positive Integer quantidade){}
 public record PagamentoRequest(@NotNull Metodo metodo,@Min(1) @Max(12) Integer parcelas){}
 public enum Metodo { PIX,CARTAO,BOLETO }
 public record ItemResponse(String codigo,int quantidade,double preco){static ItemResponse de(ItemPedido i){return new ItemResponse(i.getProduto().getCodigo(),i.getQuantidade(),i.getPrecoPraticado());}}
 public record PedidoResponse(String numero,String situacao,BigDecimal total,List<ItemResponse> itens){static PedidoResponse de(Pedido p){return new PedidoResponse(p.getNumero(),p.getSituacao().name(),p.calcularValorTotal(),p.getItens().stream().map(ItemResponse::de).toList());}}
}