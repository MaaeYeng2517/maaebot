#include <stdio.h>

int main(void) {
    int a, b, sum;

    printf("กรอกเลขจำนวนที่ 1: ");
    scanf("%d", &a);

    printf("กรอกเลขจำนวนที่ 2: ");
    scanf("%d", &b);

    sum = a + b;

    printf("ผลบวก = %d\n", sum);

    return 0;
}
