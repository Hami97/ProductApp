using System.ComponentModel.DataAnnotations;

namespace ProductApp.Model
{
    public class ProductUpsertRequest
    {
        [Required(ErrorMessage = "Product name is required")]
        public string? productName { get; set; }

        public double productPrice { get; set; }

        public string productDescription { get; set; } = null!;

        public string? productCategory { get; set; }

        public bool IsExpire { get; set; }

        public DateTime DateTime { get; set; }
    }
}
