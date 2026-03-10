using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Mvc;
using ProductApp.Data;
using ProductApp.Model;

namespace ProductApp.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class ProductController : ControllerBase
    {
        private readonly AppDBContext _context;

        public ProductController(AppDBContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<IActionResult> GetAllProducts()
        {
            try
            {
                var products = await _context.Products
                    .AsNoTracking()
                    .OrderByDescending(product => product.productId)
                    .ToListAsync();

                return Ok(products);
            }
            catch (Exception ex)
            {
                return StatusCode(500, ex.Message);
            }
        }
        
        [HttpPost("AddProduct")]
        public async Task<IActionResult> AddProduct(ProductUpsertRequest request)
        {
            try
            {
                var product = new Product
                {
                    productName = request.productName,
                    productPrice = request.productPrice,
                    productDescription = request.productDescription,
                    productCategory = request.productCategory,
                    IsExpire = request.IsExpire,
                    DateTime = request.DateTime
                };

                _context.Products.Add(product);
                await _context.SaveChangesAsync();
                return Ok(product);
            }
            catch (Exception ex)
            {
                return StatusCode(500, ex.InnerException?.Message ?? ex.Message);
            }
        }

        [HttpPut("UpdateProduct/{id}")]
        public async Task<IActionResult> UpdateProduct(ProductUpsertRequest request, int id)
        {
            try
            {
                var isRecordAvailable = await _context.Products.SingleOrDefaultAsync(m => m.productId == id);

                if (isRecordAvailable == null)
                {
                    return BadRequest("Product not Found");
                }

                isRecordAvailable.productName = request.productName;
                isRecordAvailable.productPrice = request.productPrice;
                isRecordAvailable.productDescription = request.productDescription;
                isRecordAvailable.productCategory = request.productCategory;
                isRecordAvailable.IsExpire = request.IsExpire;
                isRecordAvailable.DateTime = request.DateTime;

                await _context.SaveChangesAsync();
                return Ok(isRecordAvailable);
            }
            catch (Exception ex)
            {
                return StatusCode(500, ex.Message);
            }
        }
        
        [HttpDelete("DeleteProduct/{id}")]
        public async Task<IActionResult> DeleteProduct(int id)
        {
            try
            {
                var productExists = await _context.Products
                    .AsNoTracking()
                    .AnyAsync(product => product.productId == id);

                if (!productExists)
                {
                    return BadRequest("Product not Found");
                }

                _context.Products.Remove(new Product { productId = id });
                await _context.SaveChangesAsync();

                return NoContent();
            }
            catch (Exception ex)
            {
                return StatusCode(500, ex.Message);
            }
        }
    }
}
