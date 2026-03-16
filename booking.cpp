#include <iostream>
using namespace std;

int main(int argc, char* argv[])
{
    if(argc < 3)
    {
        cout << "Invalid data";
        return 0;
    }

    string name = argv[1];
    string place = argv[2];

    cout << "Booking Confirmed\n";
    cout << "Name: " << name << endl;
    cout << "Destination: " << place << endl;

    return 0;
}