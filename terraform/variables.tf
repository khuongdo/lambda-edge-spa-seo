variable "aws_region" {
  description = "AWS region for resources (CloudFront is global)"
  type        = string
  default     = "us-east-1"
}

variable "project_name" {
  description = "Project name for resource naming"
  type        = string
  default     = "spa-seo-lambda-edge"
}

variable "s3_bucket_name" {
  description = "S3 bucket name for SPA static files (must be globally unique)"
  type        = string
}

variable "environment" {
  description = "Environment name (dev, staging, production)"
  type        = string
  default     = "production"
}

variable "cloudfront_price_class" {
  description = "CloudFront price class (PriceClass_100, PriceClass_200, PriceClass_All)"
  type        = string
  default     = "PriceClass_100" # US, Canada, Europe only
}

# Optional: For custom domain
# variable "acm_certificate_arn" {
#   description = "ACM certificate ARN for custom domain (must be in us-east-1)"
#   type        = string
#   default     = ""
# }

# variable "domain_aliases" {
#   description = "List of domain aliases for CloudFront"
#   type        = list(string)
#   default     = []
# }
