output "cloudfront_domain_name" {
  value       = aws_cloudfront_distribution.spa_distribution.domain_name
  description = "CloudFront distribution domain name"
}

output "cloudfront_distribution_id" {
  value       = aws_cloudfront_distribution.spa_distribution.id
  description = "CloudFront distribution ID (for cache invalidation)"
}

output "cloudfront_url" {
  value       = "https://${aws_cloudfront_distribution.spa_distribution.domain_name}"
  description = "Full CloudFront HTTPS URL"
}

output "s3_bucket_name" {
  value       = aws_s3_bucket.spa_bucket.id
  description = "S3 bucket name for deploying SPA files"
}

output "s3_bucket_arn" {
  value       = aws_s3_bucket.spa_bucket.arn
  description = "S3 bucket ARN"
}

output "lambda_function_arn" {
  value       = aws_lambda_function.seo_ogp_injector.qualified_arn
  description = "Lambda@Edge function ARN with version"
}

output "lambda_function_name" {
  value       = aws_lambda_function.seo_ogp_injector.function_name
  description = "Lambda@Edge function name"
}
